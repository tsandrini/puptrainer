<script lang="ts">
	// The takes of one text by their duel score, the best on the top rung of
	// a ladder. A rung says which take it is, the three numbers the training
	// turns on, how its latest duels went and its score. A rung slides to
	// its new place when the order changes; the two takes of the duel just
	// judged are framed in their card's colour, with a chip for how many
	// places each of them moved (the rungs between them only slide: a chip
	// on every one of them would be noise).
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
	import CrownIcon from '@lucide/svelte/icons/crown';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import PlayIcon from '@lucide/svelte/icons/play';
	import { flip } from 'svelte/animate';
	import type { DuelOut, Rating, TakeOut } from '#lib/api/types.js';
	import VoiceMark from '#lib/components/app/VoiceMark.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { form, revealed, RUNG, share, type Side } from '#lib/duel.js';
	import { fmtDateTime, fmtNumber } from '#lib/format.js';
	import { i18n } from '#lib/i18n/index.svelte.js';
	import { player } from '#lib/player.svelte.js';
	import { cn } from '#lib/utils.js';
	import { factText, factTitle } from './facts.js';

	let {
		board,
		known,
		duels = [],
		moved = {},
		entered = [],
		fresh = {}
	}: {
		/** The ratings of one kind, best first. */
		board: Rating[];
		/** The takes by id, for what a rung says of its take. */
		known: Record<string, TakeOut>;
		/** The judge's duels, for how each take's latest ones went. */
		duels?: DuelOut[];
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

<div class="max-h-[44rem] overflow-x-hidden overflow-y-auto pr-0.5">
	<ol class="ladder">
		{#each board as rating (rating.take_id)}
			{@const take = known[rating.take_id]}
			{@const side = fresh[rating.take_id]}
			{@const change = side ? (moved[rating.take_id] ?? 0) : 0}
			{@const isNew = side !== undefined && entered.includes(rating.take_id)}
			{@const latest = form(duels, rating.take_id)}
			{@const rate = share(rating.wins + rating.ties / 2, rating.games)}
			<li
				animate:flip={{ duration: calm ? 0 : 480 }}
				class={cn('rung', rating.provisional && 'provisional')}
				class:first={rating.rank === 1}
				class:a={side === 'a'}
				class:b={side === 'b'}
				data-testid="duel-rank"
				data-take={rating.take_id}
				data-provisional={rating.provisional}
				data-moved={change}
			>
				<span
					class="reach"
					style:width="{(100 * (rating.score - span.low)) / span.width}%"
					aria-hidden="true"
				></span>
				<span class="place">
					{#if rating.rank === 1}
						<span data-testid="duel-best" title={i18n.t.duel.board.best}>
							<CrownIcon class="size-4" aria-label={i18n.t.duel.board.best} />
						</span>
					{:else}
						{rating.rank}
					{/if}
				</span>
				<span>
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
				<span class="min-w-0">
					{#if take}
						<a
							class="when flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
							href="/takes/{take.id}"
						>
							<VoiceMark intent={take.intent} />
							<span class="truncate">{fmtDateTime(take.recorded_at, i18n.locale)}</span>
						</a>
						<span class="numbers" data-testid="duel-rung-facts">
							{#each RUNG as row (row.key)}
								{#if revealed(take, row) !== null}
									<span title={factTitle(row.key)}>
										<span class="what">{i18n.t.duel.board.facts[row.key]}</span>
										{factText(take, row)}
									</span>
								{/if}
							{/each}
						</span>
					{:else}
						{rating.take_id.slice(0, 8)}
					{/if}
					<span class="record">
						<span
							class="form"
							title={i18n.t.duel.board.formHint}
							role="img"
							aria-label={latest.map((result) => i18n.t.duel.board.results[result]).join(', ')}
							data-testid="duel-form"
						>
							{#each latest as result, index (index)}
								<i class={result}></i>
							{/each}
						</span>
						<span title={i18n.t.duel.board.recordHint}>
							{rating.wins}–{rating.losses}–{rating.ties}
						</span>
						{#if rate !== null}
							<span title={i18n.t.duel.board.rateHint}>{fmtNumber(rate, 0, i18n.locale)} %</span>
						{/if}
						{#if rating.provisional}<span>{i18n.t.duel.board.provisional}</span>{/if}
					</span>
				</span>
				<span class="text-right whitespace-nowrap">
					<span class="block text-base leading-tight font-black text-foreground">
						{fmtNumber(rating.score, 0, i18n.locale)}
					</span>
					<span class="block text-xs text-muted-foreground">
						±{fmtNumber(rating.spread, 0, i18n.locale)}
					</span>
					{#if isNew}
						<span class="chip bg-primary/12 text-primary">{i18n.t.duel.board.entered}</span>
					{:else if change !== 0}
						<span
							class={cn(
								'chip',
								change > 0 ? 'bg-good/15 text-good' : 'bg-muted text-muted-foreground'
							)}
							aria-label={change > 0
								? i18n.t.duel.board.up(change)
								: i18n.t.duel.board.down(-change)}
							data-testid="duel-move"
						>
							{#if change > 0}<ChevronUpIcon class="size-3.5" />{:else}<ChevronDownIcon
									class="size-3.5"
								/>{/if}{Math.abs(change)}
						</span>
					{/if}
				</span>
			</li>
		{/each}
	</ol>
</div>

<style>
	/* NOTE: two rails run down the sides, and every rung is pegged to both */
	.ladder {
		--rail: color-mix(in oklab, var(--primary) 34%, var(--border));
		position: relative;
		display: grid;
		gap: 0.55rem;
		padding: 0.6rem 1.05rem;
		container-type: inline-size;
	}
	.ladder::before,
	.ladder::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 0.42rem;
		border-radius: 9999px;
		background: var(--rail);
	}
	.ladder::before {
		left: 0.1rem;
	}
	.ladder::after {
		right: 0.1rem;
	}
	.rung {
		position: relative;
		display: grid;
		grid-template-columns: 1.85rem 1.75rem minmax(0, 1fr) auto;
		align-items: center;
		column-gap: 0.4rem;
		border: 1.5px solid var(--rail);
		border-radius: 0.9rem;
		background: var(--card);
		padding: 0.4rem 0.6rem 0.4rem 0.4rem;
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
		box-shadow: 0 2px 0 var(--rail);
		transition: border-color 300ms ease;
	}
	/* NOTE: the pegs that hold a rung to the rails */
	.rung::before,
	.rung::after {
		content: '';
		position: absolute;
		top: calc(50% - 0.2rem);
		width: 0.75rem;
		height: 0.4rem;
		background: var(--rail);
	}
	.rung::before {
		right: 100%;
	}
	.rung::after {
		left: 100%;
	}
	.rung > * {
		position: relative;
	}
	.rung.first {
		border-color: var(--warning);
		box-shadow: 0 2px 0 color-mix(in oklab, var(--warning) 60%, transparent);
	}
	.rung.a {
		border-color: var(--duel-a);
	}
	.rung.b {
		border-color: var(--duel-b);
	}
	.rung.provisional {
		color: var(--muted-foreground);
	}
	/* NOTE: how far up the scores of this text the take reaches, as a wash behind its rung */
	.reach {
		position: absolute;
		inset-block: 0;
		left: 0;
		max-width: 100%;
		border-radius: 0.8rem;
		background: color-mix(in oklab, var(--primary) 8%, transparent);
		pointer-events: none;
		transition: width 500ms ease;
	}
	.place {
		display: grid;
		place-items: center;
		width: 1.85rem;
		height: 1.85rem;
		border-radius: 9999px;
		background: var(--rail);
		color: var(--foreground);
		font-weight: 900;
	}
	.rung.first .place {
		background: var(--warning);
		color: white;
	}
	.numbers,
	.record {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 0.55rem;
		font-size: 0.75rem;
		line-height: 1.35;
		color: var(--muted-foreground);
	}
	.numbers {
		color: var(--foreground);
	}
	.what {
		color: var(--muted-foreground);
	}
	.form {
		display: inline-flex;
		gap: 0.2rem;
	}
	.form i {
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 9999px;
	}
	.form .won {
		background: var(--good);
	}
	.form .lost {
		background: color-mix(in oklab, var(--muted-foreground) 55%, transparent);
	}
	.form .tied {
		box-shadow: inset 0 0 0 1.5px var(--muted-foreground);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		border-radius: 9999px;
		padding-inline: 0.3rem;
		font-size: 0.75rem;
		font-weight: 700;
		animation: pop 420ms cubic-bezier(0.2, 1.6, 0.4, 1);
	}
	/* NOTE: on a phone the date would lose its time to an ellipsis */
	@container (max-width: 22rem) {
		.rung {
			column-gap: 0.25rem;
			padding-right: 0.45rem;
		}
		.when {
			gap: 0.25rem;
			font-size: 0.8rem;
		}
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
		.reach,
		.rung {
			transition: none;
		}
	}
</style>
