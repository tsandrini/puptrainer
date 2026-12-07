<script lang="ts">
	// A ring of bars around a play button that dances to what is playing: the
	// spectrum of the moment, low notes at the top going round clockwise,
	// with the playback's progress as an arc inside it. In silence it rests
	// as a ring of dots. It shows nothing the ear has not just heard: the
	// real picture of a take comes when its card is turned over.
	import { theme } from '#lib/theme.svelte.js';

	let {
		active,
		progress = 0,
		heard = false,
		read,
		binHz,
		size = 176,
		class: className
	}: {
		/** Whether the excerpt of this ring sounds. */
		active: boolean;
		/** How far through it the playback is, 0 to 1. */
		progress?: number;
		/** Whether it has been heard: the resting dots are then filled in. */
		heard?: boolean;
		/** Fills the levels of the moment (see `ExcerptPlayer.spectrum`); false in silence. */
		read: (into: Uint8Array<ArrayBuffer>) => boolean;
		/** How far apart the bins `read` fills lie, in Hz. */
		binHz: number;
		/** How wide and high the ring is, in pixels. */
		size?: number;
		class?: string;
	} = $props();

	const BARS = 44;
	const [LOW_HZ, HIGH_HZ] = [90, 7000];
	/** The ring's measures follow its size: where the bars start, how far they reach, how thick. */
	const SIZE = $derived(size);
	const INNER = $derived(0.307 * size);
	const REACH = $derived(0.193 * size);

	let canvas = $state<HTMLCanvasElement | null>(null);
	const bins = new Uint8Array(new ArrayBuffer(1024));
	const heights = new Float32Array(BARS);

	/** The level of one bar: the loudest bin of its band, 0 to 1. */
	function level(bar: number): number {
		if (!binHz) return 0;
		const edge = (at: number) => LOW_HZ * (HIGH_HZ / LOW_HZ) ** (at / BARS);
		const from = Math.max(1, Math.floor(edge(bar) / binHz));
		const to = Math.min(bins.length - 1, Math.max(from, Math.ceil(edge(bar + 1) / binHz)));
		let top = 0;
		for (let bin = from; bin <= to; bin++) top = Math.max(top, bins[bin]);
		// NOTE: quiet overtones are what tells a full voice from a thin one: lift them
		return (top / 255) ** 1.6;
	}

	function draw(): void {
		const context = canvas?.getContext('2d');
		if (!canvas || !context) return;
		const scale = window.devicePixelRatio || 1;
		if (canvas.width !== SIZE * scale) canvas.width = canvas.height = SIZE * scale;
		context.setTransform(scale, 0, 0, scale, 0, 0);
		context.clearRect(0, 0, SIZE, SIZE);
		const colour = getComputedStyle(canvas).color;
		context.strokeStyle = context.fillStyle = colour;
		context.lineCap = 'round';
		const centre = SIZE / 2;
		for (let bar = 0; bar < BARS; bar++) {
			const angle = (bar / BARS) * 2 * Math.PI - Math.PI / 2;
			const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
			const length = heights[bar] * REACH;
			context.globalAlpha = length > 1 ? 0.4 + 0.6 * heights[bar] : heard ? 0.6 : 0.3;
			context.lineWidth = SIZE / 44;
			context.beginPath();
			context.moveTo(centre + cos * (INNER + 5), centre + sin * (INNER + 5));
			context.lineTo(centre + cos * (INNER + 5 + length), centre + sin * (INNER + 5 + length));
			context.stroke();
		}
		if (progress > 0) {
			context.globalAlpha = 0.9;
			context.lineWidth = 3;
			context.beginPath();
			context.arc(centre, centre, INNER - 2, -Math.PI / 2, -Math.PI / 2 + progress * 2 * Math.PI);
			context.stroke();
		}
		context.globalAlpha = 1;
	}

	$effect(() => {
		// NOTE: the colours follow the theme, the dots whether it was heard
		void [theme.dark, heard, canvas, SIZE];
		if (!active) {
			draw();
			return;
		}
		let frame = 0;
		let fading = 0;
		const tick = () => {
			const sounding = read(bins);
			let left = 0;
			for (let bar = 0; bar < BARS; bar++) {
				// NOTE: bars rise at once and fall slowly, as a level meter does
				const target = sounding ? level(bar) : 0;
				heights[bar] = target > heights[bar] ? target : heights[bar] * 0.86;
				left = Math.max(left, heights[bar]);
			}
			draw();
			fading = sounding ? 0 : fading + 1;
			if (sounding || (left > 0.02 && fading < 40)) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			heights.fill(0);
			queueMicrotask(draw);
		};
	});
</script>

<canvas
	bind:this={canvas}
	class={className}
	style:width="{SIZE}px"
	style:height="{SIZE}px"
	aria-hidden="true"
	data-testid="duel-ring"
	data-active={active}
></canvas>
