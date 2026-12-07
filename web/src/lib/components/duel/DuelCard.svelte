<script lang="ts">
	// One card of a duel, a playing card with two sides. Its back is all the
	// judge gets before answering: a question mark, the card's letter, a
	// pattern made from the take's sound that gives nothing away, and the
	// button that plays it, with a ring that dances to what is heard. On the
	// answer the two cards lunge at each other and turn over; the front is
	// the take itself: when it was recorded, a picture of what was played,
	// its numbers, and what the answer did to its score.
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import CheckIcon from '@lucide/svelte/icons/check';
	import CrownIcon from '@lucide/svelte/icons/crown';
	import PlayIcon from '@lucide/svelte/icons/play';
	import SquareIcon from '@lucide/svelte/icons/square';
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import type { TakeOut } from '#lib/api/types.js';
	import type { Excerpt } from '#lib/audio/excerpt.svelte.js';
	import Paw from '#lib/components/app/Paw.svelte';
	import VoiceMark from '#lib/components/app/VoiceMark.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Side } from '#lib/duel.js';
	import { fmtDateTime, fmtNumber, fmtSigned } from '#lib/format.js';
	import { i18n } from '#lib/i18n/index.svelte.js';
	import { cn } from '#lib/utils.js';
	import ExcerptOrnament from './ExcerptOrnament.svelte';
	import ExcerptPicture from './ExcerptPicture.svelte';
	import PawBurst from './PawBurst.svelte';
	import VoiceRing from './VoiceRing.svelte';

	/** What the front of a card says, known once the judge has answered. */
	export type Front = {
		take: TakeOut;
		/** The take's score before the answer and after it. */
		before: number;
		after: number;
		/** Whether this card's take was the one preferred, or the other's; neither for a tie. */
		won: boolean;
		lost: boolean;
		/** Whether it was recorded later than the other. */
		later: boolean;
		/** What its reading says of it, in a word or two each. */
		notes: string[];
		/** The take's numbers, each with its name. */
		facts: { key: string; title: string; text: string }[];
		/** Where it stands among the takes of its text now; null until the scores are in. */
		standing: { rank: number; of: number; wins: number; losses: number; ties: number } | null;
	};

	let {
		side,
		name,
		excerpt,
		caption,
		ready,
		active,
		progress,
		heard,
		both,
		busy,
		front,
		read,
		binHz,
		onplay,
		onprefer
	}: {
		side: Side;
		/** The card's letter. */
		name: string;
		/** What it plays; null while the pair is on its way. */
		excerpt: Excerpt | null;
		/** What both cards have in common, said on the back: the words they say. */
		caption: string;
		/** Whether its recording is decoded, so that it can play. */
		ready: boolean;
		/** Whether it sounds right now, and how far through. */
		active: boolean;
		progress: number;
		heard: boolean;
		/** Whether both cards were heard: only then can one be preferred. */
		both: boolean;
		/** Whether an answer is on its way: nothing more can be chosen. */
		busy: boolean;
		/** Its front, once the judge has answered; null while it lies face down. */
		front: Front | null;
		read: (into: Uint8Array<ArrayBuffer>) => boolean;
		binHz: number;
		onplay: () => void;
		onprefer: () => void;
	} = $props();

	/** Whoever asked their system for less motion gets the card without its moves. */
	const calm =
		typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	/** How long the lunge and the turn take, and when in it the card is edge-on. */
	const FLIP_MS = 760;
	const EDGE_MS = 0.6 * FLIP_MS;

	/** Which side faces the judge, and whether the card is in the middle of turning. */
	let turned = $state(false);
	let flipping = $state(false);
	const answered = $derived(front !== null);
	const score = new Tween(0, { duration: calm ? 0 : 900, easing: cubicOut });
	const points = $derived(front ? Math.round(front.after) - Math.round(front.before) : 0);

	$effect(() => {
		if (!answered) return;
		if (calm) {
			turned = true;
			return;
		}
		flipping = true;
		// NOTE: the sides are swapped while the card is edge-on, where neither shows
		const swap = setTimeout(() => (turned = true), EDGE_MS);
		const end = setTimeout(() => (flipping = false), FLIP_MS);
		return () => {
			clearTimeout(swap);
			clearTimeout(end);
		};
	});
	$effect(() => {
		if (!front || !turned) return;
		void score.set(front.before, { duration: 0 });
		void score.set(front.after);
	});
</script>

{#snippet corners()}
	{#each ['top', 'bottom'] as corner (corner)}
		<span class="corner {corner}" aria-hidden={corner === 'bottom'}>
			{name}
			<Paw class="size-3" />
		</span>
	{/each}
{/snippet}

<div
	class="seat"
	class:left={side === 'a'}
	class:right={side === 'b'}
	class:sounding={active}
	class:winner={turned && front?.won}
	class:loser={turned && front?.lost}
	class:waiting={excerpt === null}
	style:--hue="var(--duel-{side})"
	style:--dir={side === 'a' ? 1 : -1}
	data-testid="duel-card"
	data-side={side}
	data-face={turned ? 'front' : 'back'}
	data-won={front?.won ?? false}
>
	{#if turned && front?.won && !calm}<PawBurst />{/if}
	<div class="card" class:flipping>
		{#if !turned}
			<div class="back">
				{#if excerpt}<ExcerptOrnament {excerpt} class="ornament" />{/if}
				{@render corners()}
				<span class="mark" aria-hidden="true">?</span>
				{#if excerpt && !answered}
					<div class="grid place-items-center">
						<span class="plate col-start-1 row-start-1" aria-hidden="true"></span>
						<VoiceRing
							class="col-start-1 row-start-1"
							size={216}
							{active}
							{progress}
							{heard}
							{read}
							{binHz}
						/>
						<button
							type="button"
							class="play col-start-1 row-start-1"
							disabled={!ready}
							aria-label={active ? i18n.t.duel.stop(name) : i18n.t.duel.play(name)}
							onclick={onplay}
							data-testid="duel-play"
							data-sounding={active}
							data-heard={heard}
						>
							{#if active}
								<SquareIcon class="size-7 fill-current" />
							{:else}
								<PlayIcon class="size-9 translate-x-0.5 fill-current" />
							{/if}
						</button>
					</div>
					<Button
						variant="outline"
						size="lg"
						class={cn('prefer', both && 'ripe')}
						disabled={!both || busy}
						onclick={onprefer}
						data-testid="duel-prefer"
					>
						{#if side === 'a'}<ArrowLeftIcon />{/if}
						{i18n.t.duel.prefer(name)}
						{#if side === 'b'}<ArrowRightIcon />{/if}
					</Button>
					<p class="caption" data-testid="duel-caption">
						<span class="truncate">{caption}</span>
						<span>
							{i18n.t.duel.seconds(fmtNumber(excerpt.duration_s, 0, i18n.locale))} ·
							{#if heard}
								<CheckIcon class="inline size-3.5" />
								{i18n.t.duel.heard}
							{:else}
								{i18n.t.duel.unheard}
							{/if}
						</span>
					</p>
				{/if}
			</div>
		{:else if front && excerpt}
			<div class="front" data-testid="duel-reveal">
				{@render corners()}
				{#if front.won}
					<span class="crown" title={i18n.t.duel.preferred}><CrownIcon class="size-4" /></span>
				{/if}
				<a class="title" href="/takes/{front.take.id}" title={i18n.t.duel.open}>
					<VoiceMark intent={front.take.intent} />
					{fmtDateTime(front.take.recorded_at, i18n.locale)}
				</a>
				<p class="sub">
					{[i18n.t.intent[front.take.intent], front.later ? i18n.t.duel.later : '']
						.filter(Boolean)
						.join(' · ')}
				</p>
				<div class="relative">
					<ExcerptPicture {excerpt} label={i18n.t.duel.picture} class="picture" />
					<Button
						size="icon-sm"
						variant={active ? 'default' : 'outline'}
						class="absolute bottom-1.5 left-1.5 rounded-full"
						aria-label={active ? i18n.t.duel.stop(name) : i18n.t.duel.play(name)}
						onclick={onplay}
						data-testid="duel-replay"
					>
						{#if active}<SquareIcon class="fill-current" />{:else}<PlayIcon
								class="fill-current"
							/>{/if}
					</Button>
				</div>
				{#if front.notes.length}
					<p class="notes" data-testid="duel-notes">
						{#each front.notes as note (note)}<span>{note}</span>{/each}
					</p>
				{/if}
				<dl class="facts" data-testid="duel-facts">
					{#each front.facts as fact (fact.key)}
						<dt>{fact.title}</dt>
						<dd>{fact.text}</dd>
					{/each}
				</dl>
				<div class="score" data-testid="duel-score">
					<p>
						<span class="label">{i18n.t.duel.score}</span>
						<span class="points">{fmtNumber(score.current, 0, i18n.locale)}</span>
						<span
							class={cn(
								'rounded-full px-1.5 py-0.5 font-bold',
								points > 0
									? 'bg-good/15 text-good'
									: points < 0
										? 'bg-muted text-muted-foreground'
										: 'text-muted-foreground'
							)}
						>
							{i18n.t.duel.points(fmtSigned(points, 0, i18n.locale))}
						</span>
					</p>
					{#if front.standing}
						<p class="label" data-testid="duel-standing">
							{i18n.t.duel.standing(front.standing.rank, front.standing.of)} ·
							<span title={i18n.t.duel.board.recordHint}>
								{front.standing.wins}–{front.standing.losses}–{front.standing.ties}
							</span>
						</p>
					{/if}
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	/* NOTE: the seat leans, lifts and deals the card in; the card inside it turns. Lean and */
	/* lift go through variables into one `transform`: the build drops a plain `rotate: 0deg` */
	.seat {
		position: relative;
		width: min(100%, 23rem);
		margin-inline: auto;
		transform: translateY(var(--lift, 0rem)) rotate(var(--lean, 0deg));
		transition:
			transform 320ms cubic-bezier(0.2, 0.9, 0.3, 1.2),
			opacity 320ms ease;
		animation: deal 380ms cubic-bezier(0.2, 0.9, 0.3, 1.1) backwards;
	}
	@media (min-width: 40rem) {
		.seat.left {
			--lean: -2deg;
		}
		.seat.right {
			--lean: 2deg;
		}
	}
	.seat.sounding {
		--lean: 0deg;
		--lift: -0.3rem;
	}
	/* NOTE: a turned card lies straight and keeps its size: a lean or a scale blurs its text */
	.seat.winner {
		--lean: 0deg;
		--lift: -0.45rem;
	}
	.seat.loser {
		--lean: 0deg;
		--lift: 0.45rem;
		opacity: 0.74;
	}
	.seat.waiting {
		opacity: 0.6;
	}

	.card {
		container-type: inline-size;
		aspect-ratio: 5 / 7;
		border-radius: 1.15rem;
		background: var(--card);
		padding: 0.45rem;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.1),
			0 10px 24px -14px rgb(0 0 0 / 0.45);
		transition: box-shadow 320ms ease;
	}
	.seat.sounding .card {
		box-shadow:
			0 0 0 4px color-mix(in oklab, var(--hue) 30%, transparent),
			0 18px 38px -16px var(--hue);
	}
	.seat.winner .card {
		box-shadow:
			0 0 0 5px color-mix(in oklab, var(--hue) 38%, transparent),
			0 22px 46px -16px var(--hue);
	}
	.seat.loser .card {
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
	}
	.card.flipping {
		animation: flip 760ms cubic-bezier(0.4, 0, 0.3, 1);
	}

	.back,
	.front {
		position: relative;
		height: 100%;
		border-radius: 0.8rem;
		overflow: hidden;
	}
	.back {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		color: white;
		background: linear-gradient(
			155deg,
			color-mix(in oklab, var(--hue) 88%, white),
			var(--hue) 45%,
			color-mix(in oklab, var(--hue) 72%, black)
		);
	}
	/* NOTE: the fine line a card's back has inside its edge */
	.back::after {
		content: '';
		position: absolute;
		inset: 0.4rem;
		border: 1.5px solid rgb(255 255 255 / 0.55);
		border-radius: 0.55rem;
		pointer-events: none;
	}
	.back :global(.ornament) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		color: white;
	}
	.mark {
		position: relative;
		font-size: 4.4rem;
		font-weight: 900;
		line-height: 1;
		text-shadow:
			0 2px 0 rgb(0 0 0 / 0.22),
			0 0 18px color-mix(in oklab, var(--hue) 70%, black);
	}
	/* NOTE: a plain disc under the ring, so that its bars are not lost among the dots */
	.plate {
		width: 14.25rem;
		height: 14.25rem;
		border-radius: 9999px;
		background: radial-gradient(
			circle,
			color-mix(in oklab, var(--hue) 72%, black) 62%,
			transparent 72%
		);
	}
	.seat.waiting .mark {
		font-size: 6rem;
		animation: wait 1.2s ease-in-out infinite;
	}
	.play {
		position: relative;
		display: grid;
		place-items: center;
		width: 6.75rem;
		height: 6.75rem;
		border-radius: 9999px;
		background: var(--card);
		color: var(--hue);
		box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.5);
		outline: none;
		transition: transform 160ms ease;
	}
	.play:hover:not(:disabled) {
		transform: scale(1.06);
	}
	.play:active:not(:disabled) {
		transform: scale(0.95);
	}
	.play:focus-visible {
		box-shadow: 0 0 0 4px rgb(255 255 255 / 0.6);
	}
	.play:disabled {
		opacity: 0.55;
	}
	.back :global(.prefer) {
		position: relative;
		border-color: rgb(255 255 255 / 0.65);
		background: color-mix(in oklab, var(--hue) 62%, black);
		color: white;
	}
	.back :global(.prefer:disabled) {
		opacity: 0.8;
	}
	.back :global(.prefer.ripe) {
		border-color: white;
		background: white;
		color: color-mix(in oklab, var(--hue) 80%, black);
		font-weight: 800;
	}
	.back :global(.prefer.ripe:hover) {
		background: color-mix(in oklab, white 88%, var(--hue));
	}
	.caption {
		position: relative;
		display: grid;
		justify-items: center;
		max-width: 86%;
		border-radius: 0.6rem;
		background: color-mix(in oklab, var(--hue) 62%, black);
		padding: 0.2rem 0.6rem;
		font-size: 0.75rem;
		line-height: 1.35;
		text-align: center;
	}
	.caption span:first-child {
		max-width: 100%;
		font-weight: 800;
	}

	/* NOTE: the front's type and its picture follow the card's width (cqw), so that a */
	/* narrower card is the same card smaller and nothing falls off its lower edge */
	.front {
		display: flex;
		flex-direction: column;
		gap: 1.1cqw;
		border: 2px solid var(--hue);
		padding: 2.6cqw 2.8cqw 2.2cqw;
		font-size: clamp(0.62rem, 3.8cqw, 0.92rem);
		background: linear-gradient(
			180deg,
			color-mix(in oklab, var(--hue) 12%, var(--card)),
			var(--card) 42%
		);
	}
	.title {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.4em;
		margin-inline: 9cqw;
		font-size: 1.12em;
		font-weight: 800;
	}
	.title:hover {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.sub {
		margin-inline: 9cqw;
		text-align: center;
		font-size: 0.86em;
		color: var(--muted-foreground);
	}
	.front :global(.picture) {
		height: 25cqw;
	}
	.notes {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35em;
		font-size: 0.82em;
	}
	.notes span {
		border-radius: 9999px;
		background: color-mix(in oklab, var(--hue) 14%, transparent);
		padding: 0.05em 0.6em;
		font-weight: 700;
	}
	.facts {
		display: grid;
		grid-template-columns: 1fr auto;
		margin-block: auto;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}
	.facts dt,
	.facts dd {
		border-top: 1px dashed var(--border);
		padding-block: 0.27em;
	}
	.facts dt:first-of-type,
	.facts dd:first-of-type {
		border-top: 0;
	}
	.facts dt {
		color: var(--muted-foreground);
	}
	.facts dd {
		padding-left: 0.6em;
		text-align: right;
		font-weight: 700;
	}
	.score {
		border-top: 2px solid color-mix(in oklab, var(--hue) 35%, transparent);
		padding-top: 0.3em;
		text-align: center;
		font-size: 0.86em;
		font-variant-numeric: tabular-nums;
	}
	.score .points {
		font-size: 2.1em;
		font-weight: 900;
		line-height: 1.1;
	}
	.score .label {
		color: var(--muted-foreground);
	}
	.crown {
		position: absolute;
		top: 0.5rem;
		right: 0.55rem;
		z-index: 1;
		display: grid;
		place-items: center;
		width: 1.7rem;
		height: 1.7rem;
		border-radius: 9999px;
		background: var(--hue);
		color: white;
		animation: crowned 460ms cubic-bezier(0.2, 1.7, 0.4, 1) 120ms backwards;
	}

	.corner {
		position: absolute;
		z-index: 1;
		display: grid;
		justify-items: center;
		gap: 0.1rem;
		font-size: 1.25rem;
		font-weight: 900;
		line-height: 1;
	}
	.back .corner {
		border-radius: 0.5rem;
		background: color-mix(in oklab, var(--hue) 72%, black);
		padding: 0.25rem 0.3rem;
	}
	.corner.top {
		top: 0.6rem;
		left: 0.65rem;
	}
	.corner.bottom {
		right: 0.65rem;
		bottom: 0.6rem;
		transform: rotate(180deg);
	}
	.front .corner {
		color: var(--hue);
	}
	.front .corner.bottom {
		display: none;
	}

	@keyframes deal {
		from {
			opacity: 0;
			transform: translateX(calc(var(--dir) * -5rem)) rotate(calc(var(--dir) * -9deg));
		}
	}
	/* NOTE: a lunge at the other card, then the turn: edge-on at 60%, where the sides swap */
	@keyframes flip {
		0% {
			transform: perspective(70rem) translateX(0) rotateY(0deg);
		}
		16% {
			transform: perspective(70rem) translateX(calc(var(--dir) * 1.4rem))
				rotate(calc(var(--dir) * 4deg));
		}
		30% {
			transform: perspective(70rem) translateX(0) rotateY(0deg);
		}
		60% {
			transform: perspective(70rem) rotateY(90deg);
		}
		60.01% {
			transform: perspective(70rem) rotateY(-90deg);
		}
		100% {
			transform: perspective(70rem) rotateY(0deg);
		}
	}
	@keyframes wait {
		50% {
			opacity: 0.55;
		}
	}
	@keyframes crowned {
		from {
			transform: scale(0.2) rotate(-30deg);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.seat {
			animation: none;
			transition: none;
		}
		.seat.waiting .mark,
		.crown {
			animation: none;
		}
	}
</style>
