import random
from datetime import UTC, datetime, timedelta

import numpy as np
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import text

from puptrainer.analysis.worker import run_once
from puptrainer.core.duels import (
    BASE_SCORE,
    EXCERPT_S,
    Entrant,
    Game,
    agreement,
    chance,
    choose,
    excerpts,
    fit,
    gains,
    kind_of,
)
from puptrainer.core.schemas import DuelOutcome, Item, Series

from .conftest import tone, upload, wav_bytes

START = datetime(2026, 12, 1, 10, 0, tzinfo=UTC)
GARDEN = {"content_ref": "passage:garden-en@1"}
ATTEMPT = {"intent": "attempt", **GARDEN}


def game(a: str, b: str, outcome: str = "a", day: float = 0.0) -> Game:
    return Game(a=a, b=b, outcome=DuelOutcome(outcome), at=START + timedelta(days=day))


# --- scores


def test_a_take_nobody_heard_is_average_and_loosely_known() -> None:
    standings = fit(["x", "y"], [])
    assert standings["x"].score == pytest.approx(BASE_SCORE)
    assert standings["x"].games == 0 and standings["x"].spread > 200


def test_the_preferred_take_scores_higher_and_a_tie_moves_nothing() -> None:
    won = fit([], [game("x", "y", "a")])
    assert won["x"].score > BASE_SCORE > won["y"].score
    # one answer is a step, not a leap
    assert 60 < won["x"].score - BASE_SCORE < 110
    assert won["x"].score - BASE_SCORE == pytest.approx(BASE_SCORE - won["y"].score)
    assert (won["x"].wins, won["y"].losses, won["x"].games) == (1, 1, 1)
    tied = fit([], [game("x", "y", "tie")])
    assert tied["x"].score == pytest.approx(tied["y"].score) == pytest.approx(BASE_SCORE)
    assert (tied["x"].ties, tied["x"].wins) == (1, 0)
    # the second take of a duel can win as well as the first
    other = fit([], [game("x", "y", "b")])
    assert other["y"].score == pytest.approx(won["x"].score)


def test_scores_do_not_depend_on_the_order_of_the_duels() -> None:
    games = [game("x", "y"), game("y", "z"), game("x", "z"), game("z", "x"), game("y", "x", "tie")]
    forward, backward = fit([], games), fit([], games[::-1])
    for take in "xyz":
        assert forward[take].score == pytest.approx(backward[take].score, abs=1e-6)
    assert forward["x"].score > forward["y"].score > forward["z"].score


def test_a_take_that_only_ever_won_keeps_a_finite_score() -> None:
    standings = fit([], [game("x", "y")] * 20)
    assert np.isfinite(standings["x"].score) and standings["x"].score < 2600
    # more duels, a tighter score
    assert standings["x"].spread < fit([], [game("x", "y")])["x"].spread


def test_the_scores_predict_the_duels_they_were_fitted_from() -> None:
    games = [game("x", "y")] * 30 + [game("y", "x")] * 10
    standings = fit([], games)
    # three to one, pulled a little towards even by the imaginary average take
    assert chance(standings["x"].score, standings["y"].score) == pytest.approx(0.74, abs=0.03)


# --- which takes meet


def test_only_the_same_voice_words_and_microphone_meet() -> None:
    garden = kind_of(Item.PASSAGE, "en", "passage:garden-en@1", 1, 1)
    assert garden is not None
    assert garden != kind_of(Item.PASSAGE, "cs", "passage:garden-cs@1", 1, 1)
    assert garden != kind_of(Item.PASSAGE, "en", "passage:garden-en@1", 2, 1)
    assert garden != kind_of(Item.PASSAGE, "en", "passage:garden-en@1", 1, 2)
    assert kind_of(Item.FREE, "en", None, 1, 1) == kind_of(Item.FREE, "en", None, 1, 1)
    assert kind_of(Item.FREE, "en", None, 1, 1) != kind_of(Item.FREE, "cs", None, 1, 1)
    # nothing to hold them against by ear: other words, held sounds, glides
    assert kind_of(Item.PHRASE, "en", None, 1, 1) is None
    assert kind_of(Item.FREE, None, None, 1, 1) is None
    assert kind_of(Item.SUSTAIN, None, None, 1, 1) is None
    assert kind_of(Item.GLIDE, None, None, 1, 1) is None


def test_a_pair_is_drawn_within_one_kind_and_shuffled() -> None:
    entrants = [Entrant("a1", "a"), Entrant("a2", "a"), Entrant("b1", "b")]
    rng = random.Random(1)
    seen = {choose(entrants, [], {}, START, rng) for _ in range(40)}
    assert seen == {("a1", "a2", False), ("a2", "a1", False)}
    assert choose([Entrant("a1", "a"), Entrant("b1", "b")], [], {}, START, rng) is None
    assert choose([], [], {}, START, rng) is None


def test_a_pair_just_heard_waits_a_week_and_is_marked_when_it_returns() -> None:
    entrants = [Entrant("x", "k"), Entrant("y", "k")]
    heard = [game("x", "y", day=0)]
    rng = random.Random(2)
    assert choose(entrants, heard, fit([], heard), START + timedelta(days=3), rng) is None
    again = choose(entrants, heard, fit([], heard), START + timedelta(days=8), rng)
    assert again is not None and again[2] is True


def test_little_known_and_evenly_matched_pairs_come_up_more_often() -> None:
    entrants = [Entrant(name, "k") for name in ("old1", "old2", "new1", "new2")]
    games = [game("old1", "old2", "a", day=-30)] * 12
    standings = fit((e.id for e in entrants), games)
    rng = random.Random(3)
    drawn = [choose(entrants, games, standings, START, rng) for _ in range(400)]
    pairs = [frozenset(pair[:2]) for pair in drawn if pair is not None]
    assert pairs.count(frozenset(("new1", "new2"))) > 3 * pairs.count(frozenset(("old1", "old2")))


def test_agreement_counts_repeated_pairs_whichever_side_a_take_was_on() -> None:
    games = [
        game("x", "y", "a", day=0),
        game("y", "x", "b", day=8),  # x again, shown second
        game("x", "y", "b", day=16),  # y this time
        game("x", "z", "tie", day=1),
        game("x", "z", "tie", day=9),
    ]
    assert agreement(games) == (3, 2)
    assert agreement([]) == (0, 0)


# --- what is played


def level(sound: list[tuple[float, float]], step: float = 0.02) -> Series:
    """A level series from (dB, seconds) stretches."""
    values: list[float | None] = []
    for value, seconds in sound:
        values += [value] * round(seconds / step)
    return Series(start_s=0.0, step_s=step, values=values)


def test_a_short_take_is_played_whole_from_its_first_sound_to_its_last() -> None:
    short = level([(-70.0, 1.0), (-25.0, 6.0), (-70.0, 2.0)])
    (start, length), other = excerpts(short, short, random.Random(1))
    assert start == pytest.approx(0.85, abs=0.05) and length == pytest.approx(6.3, abs=0.1)
    assert other == (start, length)


def test_long_takes_are_played_over_the_same_part_of_their_words() -> None:
    # two readings of one text, the second a tenth slower, with a pause between sentences
    def reading(pace: float) -> Series:
        sentence = [(-25.0, 4.5 * pace), (-70.0, 0.5 * pace)]
        return level([(-70.0, 1.0), *(sentence * 8), (-70.0, 1.0)])

    fast, slow = reading(1.0), reading(1.1)
    for seed in range(8):
        (start_a, length_a), (start_b, length_b) = excerpts(fast, slow, random.Random(seed))
        assert EXCERPT_S * 0.7 < length_a < EXCERPT_S * 1.4
        assert length_b == pytest.approx(length_a * 1.1, rel=0.2)
        # the same share of the way through each reading, to within a pause
        assert (start_b - 1.0) / 1.1 == pytest.approx(start_a - 1.0, abs=1.2)
        assert start_a + length_a <= 41.2 and start_b + length_b <= 45.2


def test_the_louder_take_is_turned_down_and_both_up_as_far_as_neither_clips() -> None:
    # 6 dB apart: matched at the quieter one, then both up to a decibel under full scale
    assert gains((-20.0, -26.0), (-3.0, -9.0)) == (2.0, 8.0)
    # the take with the higher peaks sets how far up the two can go
    assert gains((-20.0, -26.0), (-1.0, -20.0)) == (0.0, 6.0)
    assert gains((-20.0, -20.0), (-0.5, -0.5)) == (0.0, 0.0)
    # never more than 12 dB up, and nothing at all without a level
    assert gains((-40.0, -40.0), (-30.0, -30.0)) == (12.0, 12.0)
    assert gains((None, -26.0), (-3.0, -9.0)) == (0.0, 0.0)


# --- the API


def attempts(client: TestClient, device_id: int, count: int = 3, **labels: object) -> list[str]:
    """Analysed takes of one kind, each a little higher than the one before."""
    ids = []
    for index in range(count):
        data = wav_bytes(tone(f0=180.0 + 10 * index, seconds=3.0))
        recorded = (START + timedelta(days=index)).isoformat()
        take = upload(client, device_id, data, recorded_at=recorded, **{**ATTEMPT, **labels})
        assert take.status_code == 201, take.text
        ids.append(take.json()["id"])
    while run_once(client):
        pass
    return ids


def test_duels_are_offered_judged_scored_and_taken_back(
    client: TestClient, app: FastAPI, device_id: int
) -> None:
    app.state.rng = random.Random(5)
    assert client.get("/api/v1/duels/next").json() is None
    first, second, third = attempts(client, device_id)
    pair = client.get("/api/v1/duels/next").json()
    assert {pair["a"]["take_id"], pair["b"]["take_id"]} < {first, second, third}
    assert (pair["repeat"], pair["pool"]) == (False, 3)
    # a three-second tone is played whole, both sides equally loud
    assert pair["a"]["duration_s"] == pytest.approx(3.0, abs=0.4)
    assert pair["a"]["gain_db"] == pytest.approx(pair["b"]["gain_db"], abs=0.5)

    body = {"take_a_id": first, "take_b_id": second, "outcome": "b", "client_id": "duel-0001"}
    judged = client.post("/api/v1/duels", json=body)
    assert judged.status_code == 201, judged.text
    duel = judged.json()
    (me,) = client.get("/api/v1/people").json()
    assert duel["judge_id"] == me["id"]
    assert duel["a_before"] == duel["b_before"] == pytest.approx(1500.0)
    assert duel["b_after"] > 1500 > duel["a_after"]
    # a retry of the same request stores nothing new
    again = client.post("/api/v1/duels", json=body)
    assert again.status_code == 200 and again.json()["id"] == duel["id"]
    assert len(client.get("/api/v1/duels").json()) == 1

    client.post("/api/v1/duels", json={"take_a_id": second, "take_b_id": third, "outcome": "b"})
    ratings = client.get("/api/v1/ratings").json()
    # both times the take recorded later was preferred
    assert (ratings["duels"], ratings["decided"], ratings["newer_won"]) == (2, 2, 2)
    assert [r["take_id"] for r in ratings["ratings"]] == [third, second, first]
    assert [r["rank"] for r in ratings["ratings"]] == [1, 2, 3]
    assert all(r["provisional"] for r in ratings["ratings"])
    assert len({r["kind"] for r in ratings["ratings"]}) == 1
    # the pair just judged is not offered again; the one pair left is
    for _ in range(5):
        left = client.get("/api/v1/duels/next").json()
        assert {left["a"]["take_id"], left["b"]["take_id"]} == {first, third}

    assert client.delete(f"/api/v1/duels/{duel['id']}").status_code == 204
    assert client.delete(f"/api/v1/duels/{duel['id']}").status_code == 404
    assert [r["take_id"] for r in client.get("/api/v1/ratings").json()["ratings"]] == [
        third,
        second,
    ]


def test_a_duel_needs_two_takes_that_can_meet(client: TestClient, device_id: int) -> None:
    first, second = attempts(client, device_id, 2)
    (czech,) = attempts(client, device_id, 1, language="cs", content_ref="passage:garden-cs@1")
    cases = [
        {"take_a_id": first, "take_b_id": first, "outcome": "a"},
        {"take_a_id": first, "take_b_id": "nope", "outcome": "a"},
        {"take_a_id": first, "take_b_id": czech, "outcome": "a"},
        {"take_a_id": first, "take_b_id": second, "outcome": "both"},
        {"take_a_id": first, "take_b_id": second, "outcome": "a", "judge_id": 99},
    ]
    for body in cases:
        assert client.post("/api/v1/duels", json=body).status_code == 422, body
    assert client.get("/api/v1/duels").json() == []


def test_the_pool_is_attempts_of_the_default_person_unless_asked_otherwise(
    client: TestClient, device_id: int
) -> None:
    mine = attempts(client, device_id, 2)
    everyday = attempts(client, device_id, 1, intent="habitual")
    friend = client.post("/api/v1/people", json={"name": "A friend"}).json()["id"]
    theirs = attempts(client, device_id, 2, person_id=friend)
    drill = attempts(client, device_id, 1, item="sustain", intent="drill", content_ref=None)

    def pool(**params: object) -> set[str]:
        found: set[str] = set()
        for _ in range(30):
            pair = client.get("/api/v1/duels/next", params=params).json()
            if pair is None:
                return found
            found |= {pair["a"]["take_id"], pair["b"]["take_id"]}
        return found

    assert pool() == set(mine)
    assert pool(everyday="true") == set(mine) | set(everyday)
    assert pool(person_id=friend) == set(theirs)
    assert drill[0] not in pool(everyday="true")
    # a date range narrows it: one take left, nothing to compare
    assert pool(since=(START + timedelta(hours=12)).isoformat()) == set()
    kind = client.get("/api/v1/duels/next").json()["kind"]
    assert pool(kind=kind) == set(mine) and pool(kind="other") == set()
    # the kinds the pool holds, to choose from: what they are and how many takes
    (only,) = client.get("/api/v1/duels/pool").json()
    assert (only["kind"], only["takes"], only["item"]) == (kind, 2, "passage")
    assert (only["content_ref"], only["language"]) == ("passage:garden-en@1", "en")
    assert only["device_id"] == device_id
    wider = client.get("/api/v1/duels/pool", params={"everyday": "true"}).json()
    assert [found["takes"] for found in wider] == [3]
    assert client.get("/api/v1/duels/pool", params={"person_id": friend}).json()[0]["takes"] == 2


def test_each_judge_has_their_own_scores(client: TestClient, device_id: int) -> None:
    first, second = attempts(client, device_id, 2)
    friend = client.post("/api/v1/people", json={"name": "A friend"}).json()["id"]
    (me,) = [p["id"] for p in client.get("/api/v1/people").json() if p["is_default"]]
    client.post("/api/v1/duels", json={"take_a_id": first, "take_b_id": second, "outcome": "a"})
    theirs = {"take_a_id": first, "take_b_id": second, "outcome": "b", "judge_id": friend}
    scored = client.post("/api/v1/duels", json=theirs).json()
    # their first duel starts from their own blank slate, not from mine
    assert scored["a_before"] == pytest.approx(1500.0)

    def best(**params: object) -> str:
        return client.get("/api/v1/ratings", params=params).json()["ratings"][0]["take_id"]

    assert best(judge_id=me) == first and best(judge_id=friend) == second
    together = client.get("/api/v1/ratings").json()
    assert together["duels"] == 2 and together["judge_id"] is None
    assert together["ratings"][0]["score"] == pytest.approx(together["ratings"][1]["score"])
    assert client.get("/api/v1/ratings", params={"judge_id": 99}).status_code == 404
    assert len(client.get("/api/v1/duels", params={"judge_id": friend}).json()) == 1
    # a judge heard a pair again and changed their mind
    client.post("/api/v1/duels", json={"take_a_id": second, "take_b_id": first, "outcome": "a"})
    mine = client.get("/api/v1/ratings", params={"judge_id": me}).json()
    assert (mine["repeats"], mine["agreed"]) == (1, 0)


def test_a_duel_goes_with_its_takes_and_its_judge(
    client: TestClient, app: FastAPI, device_id: int
) -> None:
    first, second, third = attempts(client, device_id)
    friend = client.post("/api/v1/people", json={"name": "A friend"}).json()["id"]
    client.post("/api/v1/duels", json={"take_a_id": first, "take_b_id": second, "outcome": "a"})
    client.post("/api/v1/duels", json={"take_a_id": second, "take_b_id": third, "outcome": "a"})
    theirs = {"take_a_id": second, "take_b_id": third, "outcome": "b", "judge_id": friend}
    client.post("/api/v1/duels", json=theirs)
    assert client.delete(f"/api/v1/takes/{first}").status_code == 204
    assert len(client.get("/api/v1/duels").json()) == 2
    assert client.delete(f"/api/v1/people/{friend}").status_code == 204
    (left,) = client.get("/api/v1/duels").json()
    assert (left["take_a_id"], left["take_b_id"]) == (second, third)
    with app.state.engine.connect() as connection:
        assert connection.execute(text("SELECT count(*) FROM duel")).scalar() == 1
