<script lang="ts">
	// Paws flying out from the middle of whatever they are put into: for the
	// take that was preferred. Decoration only, and left out for whoever
	// asked their system for less motion.
	import Paw from '#lib/components/app/Paw.svelte';

	const PAWS = 14;
	/** Where each paw flies to and how it turns: spread evenly, with a wobble that is always the same. */
	const paws = Array.from({ length: PAWS }, (_, index) => {
		const angle = (index / PAWS) * 2 * Math.PI + (index % 3) * 0.21;
		const reach = 110 + ((index * 37) % 70);
		return {
			x: Math.round(Math.cos(angle) * reach),
			y: Math.round(Math.sin(angle) * reach * 0.8),
			turn: ((index * 53) % 90) - 45,
			size: 14 + ((index * 7) % 12),
			delay: (index % 5) * 30
		};
	});
</script>

<div class="burst" aria-hidden="true" data-testid="duel-burst">
	{#each paws as paw, index (index)}
		<span
			style:--x="{paw.x}px"
			style:--y="{paw.y}px"
			style:--turn="{paw.turn}deg"
			style:animation-delay="{paw.delay}ms"
			style:width="{paw.size}px"
		>
			<Paw class="size-full" />
		</span>
	{/each}
</div>

<style>
	.burst {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: visible;
		z-index: 10;
		/* NOTE: the colour of the card it bursts from, when that sets one */
		color: var(--hue, var(--primary));
	}
	.burst span {
		position: absolute;
		left: 50%;
		top: 38%;
		aspect-ratio: 1;
		opacity: 0;
		animation: fly 900ms cubic-bezier(0.16, 0.9, 0.3, 1) forwards;
	}
	@keyframes fly {
		0% {
			opacity: 0;
			transform: translate(-50%, -50%) scale(0.3);
		}
		15% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) rotate(var(--turn))
				scale(1.15);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.burst {
			display: none;
		}
	}
</style>
