<script lang="ts">
	// The pattern on the back of a duel's card, made from the take's own
	// sound: its spectrogram cut coarse, every pitch band evened out to its
	// own loudest and quietest, and mirrored four ways into dots. Each take
	// gets a back of its own, and the back gives nothing away: evened out,
	// the picture keeps the rhythm of the words and loses how the sound is
	// spread over pitch, which is what a duel is to be judged on by ear.
	import { loadExcerpt } from '#lib/audio/excerpt.js';
	import type { Excerpt } from '#lib/audio/excerpt.svelte.js';
	import { Analyser, takeColumn } from '#lib/audio/spectrum.js';

	let { excerpt, class: className }: { excerpt: Excerpt; class?: string } = $props();

	/** A quarter of the pattern: columns of time, rows of pitch. */
	const [COLUMNS, ROWS] = [10, 14];
	const TOP_HZ = 4000;
	/** A band that moves by less than this over the excerpt is drawn as even dots. */
	const FLAT_DB = 6;
	const CELL = 12;

	let canvas = $state<HTMLCanvasElement | null>(null);
	/** The quarter's dots, 0 to 1, by row and column; null until the sound is read. */
	let quarter = $state.raw<number[][] | null>(null);

	$effect(() => {
		const { take_id, start_s, duration_s } = excerpt;
		let stale = false;
		quarter = null;
		void loadExcerpt(take_id)
			.then((buffer) => {
				if (stale) return;
				const rate = buffer.sampleRate;
				const from = Math.max(0, Math.floor(start_s * rate));
				const to = Math.min(buffer.length, Math.ceil((start_s + duration_s) * rate));
				const samples = buffer.getChannelData(0).subarray(from, Math.max(from + 1, to));
				const analyser = new Analyser(rate, 'harmonics', ROWS, TOP_HZ);
				const columns = Array.from(
					{ length: COLUMNS },
					(_, column) => takeColumn(analyser, samples, column, COLUMNS).db
				);
				quarter = Array.from({ length: ROWS }, (_, row) => {
					const band = columns.map((column) => column[row]);
					const [low, high] = [Math.min(...band), Math.max(...band)];
					return band.map((db) => (high - low < FLAT_DB ? 0.35 : (db - low) / (high - low)));
				});
			})
			.catch(() => {
				// NOTE: the card stands with a plain back
			});
		return () => (stale = true);
	});

	$effect(() => {
		const context = canvas?.getContext('2d');
		if (!canvas || !context || !quarter) return;
		const [width, height] = [2 * COLUMNS * CELL, 2 * ROWS * CELL];
		const scale = window.devicePixelRatio || 1;
		canvas.width = width * scale;
		canvas.height = height * scale;
		context.setTransform(scale, 0, 0, scale, 0, 0);
		context.clearRect(0, 0, width, height);
		context.fillStyle = getComputedStyle(canvas).color;
		for (let row = 0; row < 2 * ROWS; row++) {
			for (let column = 0; column < 2 * COLUMNS; column++) {
				// NOTE: mirrored left to right and top to bottom, the strongest dots in the middle
				const value =
					quarter[row < ROWS ? row : 2 * ROWS - 1 - row][
						column < COLUMNS ? column : 2 * COLUMNS - 1 - column
					];
				context.globalAlpha = 0.1 + 0.3 * value;
				context.beginPath();
				context.arc(
					(column + 0.5) * CELL,
					(row + 0.5) * CELL,
					(0.12 + 0.34 * value ** 1.3) * CELL,
					0,
					2 * Math.PI
				);
				context.fill();
			}
		}
	});
</script>

<canvas
	bind:this={canvas}
	class={className}
	aria-hidden="true"
	data-testid="duel-ornament"
	data-drawn={quarter !== null}
></canvas>
