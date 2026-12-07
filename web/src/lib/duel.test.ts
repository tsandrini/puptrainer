import { describe, expect, it } from 'vitest';
import type { DuelScored, Ratings, TakeOut } from './api/types.js';
import {
	boardOf,
	champion,
	doneToday,
	form,
	later,
	moved,
	moves,
	revealed,
	REVEALED,
	share,
	upset,
	winner
} from './duel.js';

const duel = (scores: [number, number, number, number]): DuelScored => ({
	id: 1,
	created_at: '2026-12-06T10:00:00Z',
	take_a_id: 'a',
	take_b_id: 'b',
	outcome: 'a',
	judge_id: 1,
	a_before: scores[0],
	a_after: scores[1],
	b_before: scores[2],
	b_after: scores[3]
});

const take = (over: Partial<TakeOut>): TakeOut =>
	({ recorded_at: '2026-12-01T10:00:00Z', metrics: {}, reading: null, ...over }) as TakeOut;

describe('duels', () => {
	it('says how far an answer moved a score, as the rounded numbers show it', () => {
		const scored = duel([1500, 1561.6, 1499.6, 1438.4]);
		expect(moved(scored, 'a')).toBe(62);
		// 1500 → 1438 on the page, so 62 and not the 61 the raw difference rounds to
		expect(moved(scored, 'b')).toBe(-62);
	});

	it('takes shares only of something', () => {
		expect(share(3, 4)).toBe(75);
		expect(share(0, 0)).toBeNull();
	});

	it('names the preferred side, and nobody for a tie', () => {
		expect(winner('a')).toBe('a');
		expect(winner('b')).toBe('b');
		expect(winner('tie')).toBeNull();
	});

	it('lists a kind’s ratings in the order they came', () => {
		const rating = (take_id: string, kind: string) => ({ take_id, kind }) as Ratings['ratings'][0];
		const ratings = {
			ratings: [rating('x', 'k'), rating('y', 'other'), rating('z', 'k')]
		} as Ratings;
		expect(boardOf(ratings, 'k').map((r) => r.take_id)).toEqual(['x', 'z']);
		expect(boardOf(ratings, null)).toHaveLength(3);
		expect(boardOf(null, 'k')).toEqual([]);
	});

	it('reads a revealed number from the metrics or from the reading', () => {
		const one = take({
			metrics: { pitch_median_hz: 199 },
			reading: {
				basis: 'same-text',
				takes: 5,
				shifts: [{ key: 'fullness_shift_db', value: -4.2, everyday: -1, wobble: 0.5 }],
				notes: []
			}
		});
		const row = (key: string) => REVEALED.find((r) => r.key === key)!;
		expect(revealed(one, row('pitch_median_hz'))).toBe(199);
		expect(revealed(one, row('fullness_shift_db'))).toBe(-4.2);
		expect(revealed(one, row('brightness_pct'))).toBeNull();
		expect(revealed(take({}), row('pitch_above_220_pct'))).toBeNull();
	});

	it('calls it an upset when the clearly lower take was preferred', () => {
		const low = { ...duel([1450, 1520, 1560, 1490]), outcome: 'a' as const };
		expect(upset(low)).toBe(true);
		expect(upset({ ...low, outcome: 'b' })).toBe(false);
		expect(upset({ ...low, outcome: 'tie' })).toBe(false);
		// close scores are no upset either way
		expect(upset({ ...duel([1500, 1560, 1520, 1460]), outcome: 'a' })).toBe(false);
	});

	it('says how many places a take moved, and nothing for a newcomer', () => {
		const rating = (take_id: string, rank: number) => ({ take_id, rank }) as Ratings['ratings'][0];
		const before = [rating('x', 1), rating('y', 2), rating('z', 3)];
		const after = [rating('z', 1), rating('x', 2), rating('y', 3), rating('new', 4)];
		expect(moves(before, after)).toEqual({ z: 2, x: -1, y: -1 });
		expect(moves([], after)).toEqual({});
		expect(champion(after)).toBe('z');
		expect(champion([])).toBeNull();
	});

	it('counts the duels of the local day', () => {
		const now = new Date(2026, 11, 6, 15, 0);
		const at = (hours: number, day = 6) => ({
			created_at: new Date(2026, 11, day, hours, 30).toISOString()
		});
		expect(doneToday([at(0), at(14), at(23, 5)], now)).toBe(2);
		expect(doneToday([], now)).toBe(0);
	});

	it('gives a take its latest results, oldest first, whichever side it stood on', () => {
		const duel = (a: string, b: string, outcome: 'a' | 'b' | 'tie', day: number) => ({
			take_a_id: a,
			take_b_id: b,
			outcome,
			created_at: `2026-12-0${day}T10:00:00Z`
		});
		const duels = [
			duel('x', 'y', 'a', 3),
			duel('y', 'x', 'a', 1),
			duel('z', 'x', 'tie', 2),
			duel('y', 'z', 'b', 4)
		];
		expect(form(duels, 'x')).toEqual(['lost', 'tied', 'won']);
		expect(form(duels, 'x', 2)).toEqual(['tied', 'won']);
		expect(form(duels, 'z')).toEqual(['tied', 'won']);
		expect(form(duels, 'nobody')).toEqual([]);
	});

	it('knows which take was recorded later', () => {
		const early = take({});
		const late = take({ recorded_at: '2026-12-03T10:00:00Z' });
		expect(later(early, late)).toBe('b');
		expect(later(late, early)).toBe('a');
		expect(later(early, early)).toBeNull();
	});
});
