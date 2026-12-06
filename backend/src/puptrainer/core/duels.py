"""Voice duels: which of two takes a judge likes better, and what the answers add up to.

A scale ("how much do I like this, one to five") drifts as the voice it rates changes;
"which of these two" stays answerable. Each duel is one such answer. This module turns
the answers into a score per take on Elo's scale, picks the next pair worth hearing, and
says which stretch of each take to play and how loud. Like readings it is pure: scores
are fitted from every duel whenever they are asked for, and nothing of it is stored.
"""

import math
import random
from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta

import numpy as np

from puptrainer.core.schemas import DuelOutcome, Item, Series

BASE_SCORE = 1500.0
"""The score of a take that wins as often as it loses against average ones."""
SCALE = 400.0
"""Elo's: 400 points apart is ten to one."""
PRIOR_GAMES = 2.0
"""How many drawn duels against an imaginary average take every take starts with: what
keeps one answer from moving a score by more than about ninety points."""
PROVISIONAL_GAMES = 5
"""A take with fewer duels than this has a score too loose to rank by."""
REPEAT_AFTER = timedelta(days=7)
"""A pair the judge has heard is not offered again sooner than this; later it is, now and
then, and the second answer says how far the judge agrees with themselves."""
REPEAT_WEIGHT = 0.3
EXCERPT_S = 10.0
"""How much of a long take a duel plays."""
WHOLE_S = 14.0
"""A take whose sound is no longer than this is played whole."""
SOUND_DB = 12.0
"""How far a level stands above the quietest moments to count as sound."""
SNAP_S = 1.0
"""How far the start and end of an excerpt may move to land in a pause."""
PAD_S = 0.15
HEADROOM_DBFS = -1.0
MAX_BOOST_DB = 12.0
MAX_ROUNDS = 1000
TOLERANCE = 1e-9
DUEL_ITEMS = frozenset({Item.PHRASE, Item.PASSAGE, Item.FREE})


@dataclass(frozen=True)
class Game:
    """One duel as the scores see it.

    Attributes:
        a: One take.
        b: The other.
        outcome: Which was preferred, or neither.
        at: When it was judged.
    """

    a: str
    b: str
    outcome: DuelOutcome
    at: datetime


@dataclass(frozen=True)
class Standing:
    """Where a take stands after the duels it was in.

    Attributes:
        score: On Elo's scale: 1500 is average, 400 points is ten to one.
        spread: About how far the score may be off, in the same points (one standard
            error); large with few duels.
        games: How many duels it was in.
        wins: How many of them it won.
        losses: How many it lost.
        ties: How many ended with no preference.
    """

    score: float
    spread: float
    games: int
    wins: int
    losses: int
    ties: int


@dataclass(frozen=True)
class Entrant:
    """A take that may be put into a duel.

    Attributes:
        id: The take.
        kind: What it may meet: takes of the same `kind` only (see `kind_of`).
    """

    id: str
    kind: str


def kind_of(
    item: Item, language: str | None, content_ref: str | None, device_id: int, person_id: int
) -> str | None:
    """What a take may be compared with by ear: the key of its kind.

    Two takes meet only when they are the same voice saying the same words into the same
    microphone: otherwise the choice is between sentences, people or microphones. Free
    speech has no fixed words and meets free speech in its language.

    Args:
        item: What the take contains.
        language: The language it is spoken in.
        content_ref: The text it reads.
        device_id: The microphone setup it was recorded on.
        person_id: Whose voice it is.

    Returns:
        The key, or `None` for a take that is not put into duels: held sounds and glides,
        and speech of no known text other than free speech in a known language.
    """
    if item not in DUEL_ITEMS:
        return None
    if content_ref is not None:
        words = content_ref
    elif item == Item.FREE and language is not None:
        words = f"free:{language}"
    else:
        return None
    return f"{person_id}/{device_id}/{words}"


def fit(takes: Iterable[str], games: Sequence[Game]) -> dict[str, Standing]:
    """Score takes from all their duels at once.

    A Bradley–Terry fit: each take gets a strength such that the chance of one being
    preferred over another is its share of their two strengths; a tie counts as half a
    win for each. Unlike Elo's running update it does not depend on the order the duels
    were judged in. Every take also has `PRIOR_GAMES` drawn duels against an imaginary
    average take, so one that has only ever won (or lost) keeps a finite score, a single
    answer moves a score by a moderate step, and takes that never met are still on one
    scale.

    Args:
        takes: The takes to score; those in `games` are added.
        games: The duels.

    Returns:
        The standing of each take.
    """
    ids = sorted({*takes, *(g.a for g in games), *(g.b for g in games)})
    index = {take: position for position, take in enumerate(ids)}
    count = len(ids)
    met = np.zeros((count, count))
    won = np.full(count, PRIOR_GAMES / 2.0)
    tally = np.zeros((count, 3), dtype=int)
    for game in games:
        a, b = index[game.a], index[game.b]
        if a == b:
            continue
        met[a, b] += 1
        met[b, a] += 1
        if game.outcome == DuelOutcome.TIE:
            won[a] += 0.5
            won[b] += 0.5
            tally[a, 2] += 1
            tally[b, 2] += 1
        else:
            winner, loser = (a, b) if game.outcome == DuelOutcome.A else (b, a)
            won[winner] += 1
            tally[winner, 0] += 1
            tally[loser, 1] += 1
    strength = np.ones(count)
    for _ in range(MAX_ROUNDS):
        pairs = strength[:, None] + strength[None, :]
        shared = (met / pairs).sum(axis=1) + PRIOR_GAMES / (strength + 1.0)
        updated = won / shared
        done = np.max(np.abs(np.log(updated / strength)), initial=0.0) < TOLERANCE
        strength = updated
        if done:
            break
    chance = strength[:, None] / (strength[:, None] + strength[None, :])
    anchor = strength / (strength + 1.0)
    information = (met * chance * (1.0 - chance)).sum(axis=1) + PRIOR_GAMES * anchor * (
        1.0 - anchor
    )
    spread = SCALE / math.log(10.0) / np.sqrt(information)
    return {
        take: Standing(
            score=BASE_SCORE + SCALE * math.log10(strength[i]),
            spread=float(spread[i]),
            games=int(tally[i].sum()),
            wins=int(tally[i, 0]),
            losses=int(tally[i, 1]),
            ties=int(tally[i, 2]),
        )
        for take, i in index.items()
    }


def chance(first: float, second: float) -> float:
    """The chance that a take scored `first` is preferred over one scored `second`."""
    return 1.0 / (1.0 + 10.0 ** ((second - first) / SCALE))


def choose(
    entrants: Sequence[Entrant],
    games: Sequence[Game],
    standings: dict[str, Standing],
    now: datetime,
    rng: random.Random,
) -> tuple[str, str, bool] | None:
    """Pick the next pair for a judge to hear.

    Any two entrants of one kind can meet. A pair is the likelier the less is known
    about its takes (few duels so far) and the closer their scores are, since a duel
    whose outcome is foregone teaches little; the draw stays random, so every pair keeps
    a chance. A pair the judge has heard within `REPEAT_AFTER` is left out, and one
    heard longer ago is less likely than a fresh one.

    Args:
        entrants: The takes in the pool.
        games: The duels this judge has judged.
        standings: Their scores so far (`fit`); a take without one counts as new.
        now: The current time.
        rng: The source of randomness.

    Returns:
        The two takes in the order to show them (shuffled), and whether the judge has
        heard the pair before; `None` when no two takes of the pool can meet now.
    """
    heard: dict[frozenset[str], datetime] = {}
    for game in games:
        pair = frozenset((game.a, game.b))
        heard[pair] = max(game.at, heard.get(pair, game.at))
    by_kind: dict[str, list[str]] = {}
    for entrant in entrants:
        by_kind.setdefault(entrant.kind, []).append(entrant.id)
    pairs: list[tuple[str, str, bool]] = []
    weights: list[float] = []
    for members in by_kind.values():
        ordered = sorted(members)
        for position, first in enumerate(ordered):
            for second in ordered[position + 1 :]:
                last = heard.get(frozenset((first, second)))
                if last is not None and now - last < REPEAT_AFTER:
                    continue
                one, other = standings.get(first), standings.get(second)
                even = chance(
                    BASE_SCORE if one is None else one.score,
                    BASE_SCORE if other is None else other.score,
                )
                unknown = 1.0 / (1 + (0 if one is None else one.games)) + 1.0 / (
                    1 + (0 if other is None else other.games)
                )
                weight = (0.1 + 4.0 * even * (1.0 - even)) * unknown
                pairs.append((first, second, last is not None))
                weights.append(weight * (REPEAT_WEIGHT if last is not None else 1.0))
    if not pairs:
        return None
    first, second, repeat = rng.choices(pairs, weights=weights)[0]
    return (first, second, repeat) if rng.random() < 0.5 else (second, first, repeat)


def agreement(games: Sequence[Game]) -> tuple[int, int]:
    """How far a judge agrees with themselves on pairs they heard more than once.

    Args:
        games: The duels of one judge.

    Returns:
        How many times a pair was judged again, and how many of those answers were the
        same as the answer before on that pair.
    """
    last: dict[frozenset[str], str] = {}
    repeats = agreed = 0
    for game in sorted(games, key=lambda g: g.at):
        pair = frozenset((game.a, game.b))
        answer = {DuelOutcome.A: game.a, DuelOutcome.B: game.b}.get(game.outcome, "")
        if pair in last:
            repeats += 1
            agreed += answer == last[pair]
        last[pair] = answer
    return repeats, agreed


def _sounding(level: Series) -> np.ndarray:
    """Per value of a level series, whether the take sounds there."""
    values = np.array([np.nan if v is None else v for v in level.values], dtype=float)
    heard = values[~np.isnan(values)]
    if not len(heard):
        return np.zeros(len(values), dtype=bool)
    floor = float(np.percentile(heard, 10))
    return np.nan_to_num(values, nan=-np.inf) >= floor + SOUND_DB


def _snap(sounding: np.ndarray, step_s: float, position: int, direction: int) -> int:
    """The nearest pause from `position` going `direction`, within `SNAP_S`; else itself."""
    reach = int(SNAP_S / step_s)
    for offset in range(reach + 1):
        index = position + direction * offset
        if index < 0 or index >= len(sounding):
            return max(0, min(len(sounding) - 1, index))
        if not sounding[index]:
            return index
    return position


def excerpts(
    first: Series, second: Series, rng: random.Random
) -> tuple[tuple[float, float], tuple[float, float]]:
    """The stretch of each of two takes that a duel plays.

    Two takes of the same words are played over the same part of them: the same share of
    the way through each take's sound, about `EXCERPT_S` long, with the ends moved into
    a pause where one is near. Readings differ in pace by a few percent, so the two
    stretches are a word or two apart at most. Takes whose sound is short are played
    whole.

    Args:
        first: The level of one take over time (`level_db`).
        second: The level of the other.
        rng: The source of randomness (where in the takes the stretch lies).

    Returns:
        For each take, where to start and how long to play, in seconds.
    """
    tracks = []
    for level in (first, second):
        sounding = _sounding(level)
        found = np.flatnonzero(sounding)
        low, high = (int(found[0]), int(found[-1])) if len(found) else (0, len(sounding) - 1)
        tracks.append((level, sounding, low, max(high, low)))
    lengths = [(high - low + 1) * level.step_s for level, _, low, high in tracks]
    share = min(1.0, EXCERPT_S / float(np.mean(lengths))) if max(lengths) > WHOLE_S else 1.0
    offset = rng.uniform(0.0, 1.0 - share)
    out = []
    for level, sounding, low, high in tracks:
        span = high - low + 1
        start = low + round(offset * span)
        end = min(high, start + round(share * span))
        if share < 1.0:
            start = _snap(sounding, level.step_s, start, -1)
            end = _snap(sounding, level.step_s, end, 1)
        begin = max(0.0, level.start_s + start * level.step_s - PAD_S)
        finish = level.start_s + end * level.step_s + PAD_S
        out.append((round(begin, 2), round(finish - begin, 2)))
    return out[0], out[1]


def gains(
    levels: tuple[float | None, float | None], peaks: tuple[float | None, float | None]
) -> tuple[float, float]:
    """How much to turn each of two takes up or down so they play equally loud.

    In a comparison by ear the louder of two sounds tends to win. The louder take is
    brought down to the other, then both are raised together as far as neither clips,
    by `MAX_BOOST_DB` at most.

    Args:
        levels: The speech level of each take in dBFS; `None` when unmeasured.
        peaks: The highest sample of each in dBFS.

    Returns:
        The gain of each in dB; zero for both when a level is missing.
    """
    first, second = levels
    if first is None or second is None:
        return 0.0, 0.0
    quieter = min(first, second)
    matched = [quieter - first, quieter - second]
    room = [
        HEADROOM_DBFS - (peak + gain)
        for peak, gain in zip(peaks, matched, strict=True)
        if peak is not None
    ]
    boost = max(0.0, min([MAX_BOOST_DB, *room]))
    return round(matched[0] + boost, 1), round(matched[1] + boost, 1)
