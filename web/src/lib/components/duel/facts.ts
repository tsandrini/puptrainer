// A take's numbers as a duel shows them, on a card's front and on a rung of
// the ladder: a metric with its unit, a distance from the everyday voice
// with its sign.

import type { TakeOut } from '#lib/api/types.js';
import { app } from '#lib/app.svelte.js';
import { revealed, type REVEALED } from '#lib/duel.js';
import { fmtMetric, fmtSigned } from '#lib/format.js';
import { i18n } from '#lib/i18n/index.svelte.js';

type Row = (typeof REVEALED)[number];

/** The name of one of a take's numbers. */
export const factTitle = (key: string): string => i18n.pick(app.measure(key)?.titles) || key;

/** One of a take's numbers as text; a dash when the take has none. */
export function factText(take: TakeOut, row: Row): string {
	const value = revealed(take, row);
	if (value === null) return '–';
	if (row.from === 'metric') {
		const metric = app.metric(row.key);
		return metric ? fmtMetric(value, metric, i18n.locale) : `${value}`;
	}
	const measure = app.measure(row.key);
	const text = fmtSigned(value, measure?.decimals ?? 1, i18n.locale);
	return measure?.unit ? `${text} ${measure.unit}` : text;
}
