<script lang="ts">
	// What a duel played of a take, as a picture: the spectrogram of the
	// excerpt in the app's colours, time to the right, pitch and overtones
	// upwards. Shown when a card is turned over, never before: until then
	// the ear decides alone.
	import { loadExcerpt } from '#lib/audio/excerpt.js';
	import type { Excerpt } from '#lib/audio/excerpt.svelte.js';
	import {
		Analyser,
		layoutHeight,
		paintColumn,
		ramp,
		rampTop,
		takeColumn,
		type Column
	} from '#lib/audio/spectrum.js';
	import { theme } from '#lib/theme.svelte.js';
	import { cn } from '#lib/utils.js';

	let {
		excerpt,
		label,
		class: className = 'h-24'
	}: {
		excerpt: Excerpt;
		/** What the picture is, for whoever cannot see it. */
		label: string;
		/** The picture's height. */
		class?: string;
	} = $props();

	const COLUMNS = 240;
	const LAYOUT = { rows: 72, gap: 0, levelRows: 0 };
	/** Speech has little above this; a lower top gives the overtones more of the picture. */
	const TOP_HZ = 4000;

	let canvas = $state<HTMLCanvasElement | null>(null);
	let columns = $state.raw<Column[] | null>(null);
	const colours = $derived(ramp(theme.dark));

	$effect(() => {
		const { take_id, start_s, duration_s } = excerpt;
		let stale = false;
		columns = null;
		void loadExcerpt(take_id)
			.then((buffer) => {
				if (stale) return;
				const rate = buffer.sampleRate;
				const from = Math.max(0, Math.floor(start_s * rate));
				const to = Math.min(buffer.length, Math.ceil((start_s + duration_s) * rate));
				const samples = buffer.getChannelData(0).subarray(from, Math.max(from + 1, to));
				const analyser = new Analyser(rate, 'harmonics', LAYOUT.rows, TOP_HZ);
				columns = Array.from({ length: COLUMNS }, (_, column) =>
					takeColumn(analyser, samples, column, COLUMNS)
				);
			})
			.catch(() => {
				// NOTE: the card stands without its picture
			});
		return () => (stale = true);
	});

	$effect(() => {
		const context = canvas?.getContext('2d');
		if (!context || !columns) return;
		const image = context.createImageData(COLUMNS, layoutHeight(LAYOUT));
		const loudest = Math.max(...columns.map((column) => Math.max(...column.db)));
		columns.forEach((column, x) =>
			paintColumn(image, x, column, rampTop(loudest), colours, LAYOUT)
		);
		context.putImageData(image, 0, 0);
	});
</script>

<div role="img" aria-label={label} data-testid="duel-picture" data-drawn={columns !== null}>
	<canvas
		bind:this={canvas}
		width={COLUMNS}
		height={layoutHeight(LAYOUT)}
		class={cn('block w-full rounded-xl border bg-card', className)}
		aria-hidden="true"
	></canvas>
</div>
