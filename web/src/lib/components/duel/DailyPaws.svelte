<script lang="ts">
	// A paw per duel judged today, up to the day's ten: a small thing to
	// fill, since a few duels every day teach the scores more than many once.
	import Paw from '#lib/components/app/Paw.svelte';
	import { i18n } from '#lib/i18n/index.svelte.js';
	import { cn } from '#lib/utils.js';

	let { done, goal = 10 }: { done: number; goal?: number } = $props();
</script>

<div data-testid="duel-today" data-done={done}>
	<div class="flex items-center gap-1" aria-hidden="true">
		{#each { length: goal }, index (index)}
			<span
				class={cn(
					'paw grid size-6 place-items-center rounded-full transition-colors',
					index < done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground/40',
					index === done - 1 && 'newest'
				)}
			>
				<Paw class="size-3.5" />
			</span>
		{/each}
	</div>
	<p class="mt-1.5 text-sm text-muted-foreground">
		{done >= goal ? i18n.t.duel.todayDone(done - goal) : i18n.t.duel.today(done, goal)}
	</p>
</div>

<style>
	.newest {
		animation: stamp 380ms cubic-bezier(0.2, 1.7, 0.4, 1);
	}
	@keyframes stamp {
		from {
			transform: scale(1.9) rotate(-18deg);
			opacity: 0.2;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.newest {
			animation: none;
		}
	}
</style>
