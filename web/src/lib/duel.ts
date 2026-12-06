// Voice duels, the parts that need no browser: what an answer did to a
// score, how often the later take or the same answer won, and which
// measurements to set side by side once a pair is revealed.

import type { DuelOutcome, DuelScored, Rating, Ratings, TakeOut } from './api/types.js';
import { shiftOf } from './targets.js';

export type Side = 'a' | 'b';

/** The share `part` is of `whole`, in percent; null when there is nothing to take a share of. */
export const share = (part: number, whole: number): number | null =>
	whole > 0 ? (100 * part) / whole : null;

/** How many points a side's score moved by, rounded as it is shown. */
export const moved = (duel: DuelScored, side: Side): number =>
	Math.round(duel[`${side}_after`]) - Math.round(duel[`${side}_before`]);

/** The side a judge preferred; null for no difference. */
export const winner = (outcome: DuelOutcome): Side | null => (outcome === 'tie' ? null : outcome);

/** The ratings of one kind, best first, as the leaderboard lists them. */
export const boardOf = (ratings: Ratings | null, kind: string | null): Rating[] =>
	(ratings?.ratings ?? []).filter((rating) => kind === null || rating.kind === kind);

/** What is set side by side when a pair is revealed: a metric of the take, or a shift of its reading. */
export const REVEALED = [
	{ key: 'pitch_median_hz', from: 'metric' },
	{ key: 'pitch_above_220_pct', from: 'metric' },
	{ key: 'brightness_pct', from: 'shift' },
	{ key: 'fullness_shift_db', from: 'shift' },
	{ key: 'lightness_shift_db', from: 'shift' },
	{ key: 'clarity_shift_db', from: 'shift' }
] as const;

/** One of `REVEALED` for a take; null when the take has no such number. */
export function revealed(take: TakeOut, row: (typeof REVEALED)[number]): number | null {
	if (row.from === 'metric') return take.metrics[row.key] ?? null;
	return shiftOf(take.reading, row.key)?.value ?? null;
}

/** Which of two takes was recorded later; null when at the same moment. */
export function later(a: TakeOut, b: TakeOut): Side | null {
	const [first, second] = [Date.parse(a.recorded_at), Date.parse(b.recorded_at)];
	return first === second ? null : first > second ? 'a' : 'b';
}
