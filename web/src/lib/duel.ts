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

/** How far apart two scores have to be for the lower one's win to be called an upset. */
const UPSET_POINTS = 40;

/** Whether the take that stood clearly lower before the duel was the one preferred. */
export function upset(duel: DuelScored): boolean {
	const side = winner(duel.outcome);
	if (side === null) return false;
	const other: Side = side === 'a' ? 'b' : 'a';
	return duel[`${side}_before`] <= duel[`${other}_before`] - UPSET_POINTS;
}

/**
 * How many places each take moved between two states of a list: up is positive.
 * A take that was not on the list before has no move.
 */
export function moves(before: readonly Rating[], after: readonly Rating[]): Record<string, number> {
	const was = Object.fromEntries(before.map((rating) => [rating.take_id, rating.rank]));
	const out: Record<string, number> = {};
	for (const rating of after) {
		const rank = was[rating.take_id];
		if (rank !== undefined && rank !== rating.rank) out[rating.take_id] = rank - rating.rank;
	}
	return out;
}

/** The take at the top of a list; null for an empty one. */
export const champion = (board: readonly Rating[]): string | null => board[0]?.take_id ?? null;

/** How many of the duels were judged on the local day of `now`. */
export function doneToday(duels: readonly { created_at: string }[], now: Date): number {
	const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
	return duels.filter((duel) => Date.parse(duel.created_at) >= midnight).length;
}

/** Which of two takes was recorded later; null when at the same moment. */
export function later(a: TakeOut, b: TakeOut): Side | null {
	const [first, second] = [Date.parse(a.recorded_at), Date.parse(b.recorded_at)];
	return first === second ? null : first > second ? 'a' : 'b';
}
