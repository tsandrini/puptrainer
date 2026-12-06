<script lang="ts">
	// The takes of one text by their duel score, the best first, as a ladder:
	// a row slides to its new place when the order changes, the two takes of
	// the duel just judged are marked in their card's colour, and a chip
	// says how many places each of them moved (the rows between them only
	// slide: a chip on every one of them would be noise).
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
	import CrownIcon from '@lucide/svelte/icons/crown';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import PlayIcon from '@lucide/svelte/icons/play';
	import { flip } from 'svelte/animate';
	import type { Rating, TakeOut } from '#lib/api/types.js';
	import VoiceMark from '#lib/components/app/VoiceMark.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Side } from '#lib/duel.js';
	import { fmtDateTime, fmtNumber } from '#lib/format.js';
	import { i18n } from '#lib/i18n/index.svelte.js';
	import { player } from '#lib/player.svelte.js';
	import { cn } from '#lib/utils.js';

	let {
		board,
		known,
		moved = {},
		entered = [],
		fresh = {}
	}: {
		/** The ratings of one kind, best first. */
		board: Rating[];
		/** The takes by id, for what a row says of its take. */
		known: Record<string, TakeOut>;
		/** How many places a take moved by the last answer; up is positive. */
		moved?: Record<string, number>;
		/** The takes the last answer put on the ladder for the first time. */
		entered?: string[];
		/** The takes of the duel just judged, by the side they stood on. */
		fresh?: Record<string, Side>;
	} = $props();

	const calm =
		typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const takes = $derived(board.flatMap((rating) => known[rating.take_id] ?? []));
	const span = $derived.by(() => {
		const scores = board.map((rating) => rating.score);
		const low = Math.min(...scores) - 40;
		return { low, width: Math.max(1, Math.max(...scores) - low) };
	});
</script>

<ol class="max-h-[30rem] space-y-1 overflow-x-hidden overflow-y-auto pr-0.5">
	{#each board as rating (rating.take_id)}
		{@const take = known[rating.take_id]}
		{@const side = fresh[rating.take_id]}
		{@const change = side ? (moved[rating.take_id] ?? 0) : 0}
		{@const isNew = side !== undefined && entered.includes(rating.take_id)}
		<li
			animate:flip={{ duration: calm ? 0 : 480 }}
			class={cn(
				'relative grid grid-cols-[1.5rem_1.75rem_minmax(0,1fr)_auto] items-center gap-x-1.5 overflow-hidden rounded-xl border bg-card px-2 py-1 text-sm tabular-nums transition-colors',
				rating.provisional && 'text-muted-foreground',
				side === 'a' && 'border-(--duel-a)',
				side === 'b' && 'border-(--duel-b)'
			)}
			data-testid="duel-rank"
			data-take={rating.take_id}
			data-provisional={rating.provisional}
			data-moved={change}
		>
			<span
				class="pointer-events-none absolute inset-y-0 left-0 bg-primary/8 transition-[width] duration-500"
				style:width="{(100 * (rating.score - span.low)) / span.width}%"
			></span>
			<span class="relative text-center font-black">
				{#if rating.rank === 1}
					<span data-testid="duel-best" title={i18n.t.duel.board.best}>
						<CrownIcon class="mx-auto size-4 text-warning" aria-label={i18n.t.duel.board.best} />
					</span>
				{:else}
					{rating.rank}
				{/if}
			</span>
			<span class="relative">
				{#if take}
					<Button
						size="icon-sm"
						variant={player.holds(take.id) ? 'default' : 'ghost'}
						class="rounded-full"
						aria-label={player.sounds(take.id) ? i18n.t.player.pause : i18n.t.duel.board.play}
						title={i18n.t.duel.board.play}
						onclick={() => player.toggle(take, takes)}
					>
						{#if player.sounds(take.id)}<PauseIcon class="fill-current" />{:else}<PlayIcon
								class="fill-current"
							/>{/if}
					</Button>
				{/if}
			</span>
			<span class="relative min-w-0">
				{#if take}
					<a
						class="flex items-center gap-1.5 truncate underline-offset-4 hover:underline"
						href="/takes/{take.id}"
					>
						<VoiceMark intent={take.intent} />
						<span class="truncate">{fmtDateTime(take.recorded_at, i18n.locale)}</span>
					</a>
				{:else}
					{rating.take_id.slice(0, 8)}
				{/if}
				<span class="block text-xs text-muted-foreground" title={i18n.t.duel.board.recordHint}>
					{rating.wins}–{rating.losses}–{rating.ties}
					{#if rating.provisional}· {i18n.t.duel.board.provisional}{/if}
				</span>
			</span>
			<span class="relative flex items-center gap-1 text-right whitespace-nowrap">
				{#if isNew}
					<span class="chip rounded-full bg-primary/12 px-1.5 text-xs font-bold text-primary">
						{i18n.t.duel.board.entered}
					</span>
				{:else if change !== 0}
					<span
						class={cn(
							'chip inline-flex items-center rounded-full px-1 text-xs font-bold',
							change > 0 ? 'bg-good/15 text-good' : 'bg-muted text-muted-foreground'
						)}
						aria-label={change > 0 ? i18n.t.duel.board.up(change) : i18n.t.duel.board.down(-change)}
						data-testid="duel-move"
					>
						{#if change > 0}<ChevronUpIcon class="size-3.5" />{:else}<ChevronDownIcon
								class="size-3.5"
							/>{/if}{Math.abs(change)}
					</span>
				{/if}
				<span>
					<span class="font-extrabold text-foreground">
						{fmtNumber(rating.score, 0, i18n.locale)}
					</span>
					<span class="text-xs text-muted-foreground">
						±{fmtNumber(rating.spread, 0, i18n.locale)}
					</span>
				</span>
			</span>
		</li>
	{/each}
</ol>

<style>
	.chip {
		animation: pop 420ms cubic-bezier(0.2, 1.6, 0.4, 1);
	}
	@keyframes pop {
		from {
			transform: scale(0.4);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.chip {
			animation: none;
		}
	}
</style>
