<script lang="ts">
	// Voice duels: two takes of the same words, heard one after the other
	// and equally loud, with nothing shown about either until the judge has
	// said which sounds better (or that they hear no difference). The two
	// stand against each other as cards, each with a ring that dances to
	// what it plays. On the answer the cards turn over: which takes they
	// were, a picture of what was played, what the answer did to their
	// scores, and what differs between them. Beside it the takes of that
	// text climb and fall on a ladder, and a row of paws fills up with the
	// day's duels.
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import CrownIcon from '@lucide/svelte/icons/crown';
	import EqualIcon from '@lucide/svelte/icons/equal';
	import PlayIcon from '@lucide/svelte/icons/play';
	import SquareIcon from '@lucide/svelte/icons/square';
	import UndoIcon from '@lucide/svelte/icons/undo-2';
	import ZapIcon from '@lucide/svelte/icons/zap';
	import { onDestroy, tick, untrack } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { fly } from 'svelte/transition';
	import {
		createDuel,
		deleteDuel,
		fetchAllTakes,
		fetchDuelPool,
		fetchDuels,
		fetchNextDuel,
		fetchRatings,
		fetchTake
	} from '#lib/api/index.js';
	import type {
		DuelKind,
		DuelOutcome,
		DuelPair,
		DuelScored,
		Ratings,
		TakeOut
	} from '#lib/api/types.js';
	import { app } from '#lib/app.svelte.js';
	import { loadExcerpt } from '#lib/audio/excerpt.js';
	import { ExcerptPlayer } from '#lib/audio/excerpt.svelte.js';
	import Empty from '#lib/components/app/Empty.svelte';
	import Help from '#lib/components/app/Help.svelte';
	import PersonSelect from '#lib/components/app/PersonSelect.svelte';
	import VoiceMark from '#lib/components/app/VoiceMark.svelte';
	import DailyPaws from '#lib/components/duel/DailyPaws.svelte';
	import ExcerptPicture from '#lib/components/duel/ExcerptPicture.svelte';
	import Ladder from '#lib/components/duel/Ladder.svelte';
	import PawBurst from '#lib/components/duel/PawBurst.svelte';
	import VoiceRing from '#lib/components/duel/VoiceRing.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import {
		boardOf,
		champion,
		doneToday,
		later,
		moved,
		moves,
		REVEALED,
		revealed,
		share,
		upset,
		winner,
		type Side
	} from '#lib/duel.js';
	import { fmtDateTime, fmtMetric, fmtNumber, fmtSigned } from '#lib/format.js';
	import { i18n } from '#lib/i18n/index.svelte.js';
	import { newId } from '#lib/queue.svelte.js';
	import { cn } from '#lib/utils.js';
	import { ViewState } from '#lib/view.svelte.js';

	const SIDES: Side[] = ['a', 'b'];
	const NAME: Record<Side, string> = { a: 'A', b: 'B' };
	const DAILY = 10;
	/** Whoever asked their system for less motion gets the page without its moves. */
	const calm =
		typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const TURN_MS = calm ? 0 : 210;

	const view = new ViewState('duel', { kind: '', everyday: false as boolean, judge: '' });
	const v = view.value;
	const sound = new ExcerptPlayer();

	/** The kinds of take the pool holds; null until they are read. */
	let pool = $state.raw<DuelKind[] | null>(null);
	/** The pair to hear: undefined while it is on its way, null when no two takes can meet. */
	let pair = $state.raw<DuelPair | null | undefined>(undefined);
	/** The two takes themselves, shown once the judge has answered. */
	let takes = $state.raw<Record<Side, TakeOut> | null>(null);
	let failed = $state(false);
	/** Both recordings are decoded: either side starts at once. */
	let ready = $state(false);
	let soundLost = $state(false);
	let heard = $state<Record<Side, boolean>>({ a: false, b: false });
	let verdict = $state.raw<DuelScored | null>(null);
	let saving = $state(false);
	let voteLost = $state(false);
	let ratings = $state.raw<Ratings | null>(null);
	let ratingsLost = $state(false);
	/** How many duels this judge has judged today. */
	let today = $state(0);
	/** The default person's takes by id, for the list of the best ones. */
	let known = $state.raw<Record<string, TakeOut>>({});
	/**
	 * What the answer just given did to the ladder: the places its two takes moved, which
	 * of them is new on it, and whether its top changed hands.
	 */
	let climbed = $state.raw<Record<string, number>>({});
	let entered = $state.raw<string[]>([]);
	let crowned = $state(false);

	/** The button that goes on to the next pair: it takes the focus once the cards are turned over. */
	let onward = $state<HTMLElement | null>(null);
	/** The scores on the turned cards, counted from what they were to what they are. */
	const tally: Record<Side, Tween<number>> = {
		a: new Tween(0, { duration: calm ? 0 : 900, easing: cubicOut }),
		b: new Tween(0, { duration: calm ? 0 : 900, easing: cubicOut })
	};

	/** The id the answer to the pair on screen is stored under: a retry stores nothing twice. */
	let ticket = '';
	/** The load in flight: an older one that answers late is dropped. */
	let turn = 0;

	const judge = $derived(app.people.find((person) => `${person.id}` === v.judge) ?? app.me);
	/** The kinds two takes of which can meet. */
	const kinds = $derived((pool ?? []).filter((found) => found.takes >= 2));
	const mics = $derived(new Set((pool ?? []).map((found) => found.device_id)).size);
	const both = $derived(heard.a && heard.b);
	const won = $derived(verdict ? winner(verdict.outcome) : null);
	/** The kind the list beside the cards is of: the chosen one, else the pair's, else the largest. */
	const boardKind = $derived(v.kind || pair?.kind || kinds[0]?.kind || null);
	const board = $derived(boardOf(ratings, boardKind));
	const newer = $derived(ratings ? share(ratings.newer_won, ratings.decided) : null);
	const steady = $derived(ratings ? share(ratings.agreed, ratings.repeats) : null);
	/** The takes of the duel just judged, by their side: the ladder marks them in their colours. */
	const fresh = $derived<Record<string, Side>>(
		verdict ? { [verdict.take_a_id]: 'a', [verdict.take_b_id]: 'b' } : {}
	);

	function kindName(found: DuelKind | undefined): string {
		if (!found) return '';
		const text =
			app.passage(found.content_ref)?.title ??
			(found.content_ref
				? i18n.t.item[found.item]
				: `${i18n.t.duel.free}${found.language ? `, ${i18n.language(found.language)}` : ''}`);
		const mic = app.devices.find((device) => device.id === found.device_id)?.name;
		return mics > 1 && mic ? `${text} · ${mic}` : text;
	}
	const kindOf = (key: string | null | undefined) => pool?.find((found) => found.kind === key);

	/** A number of `REVEALED` as it is shown: a metric with its unit, a distance with its sign. */
	function shown(take: TakeOut, row: (typeof REVEALED)[number]): string {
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
	const rowTitle = (key: string) => i18n.pick(app.measure(key)?.titles) || key;
	const rows = $derived(
		takes === null
			? []
			: REVEALED.filter(
					(row) => revealed(takes!.a, row) !== null && revealed(takes!.b, row) !== null
				)
	);

	/** A card's face turning away, or towards the judge once the other has gone. */
	function turnFace(_node: Element, { arriving }: { arriving: boolean }) {
		return {
			delay: arriving ? TURN_MS : 0,
			duration: TURN_MS,
			css: (t: number) =>
				`transform: perspective(60rem) rotateY(${(arriving ? -1 : 1) * (1 - t) * 90}deg)`
		};
	}

	async function load(): Promise<void> {
		const mine = ++turn;
		sound.stop();
		pair = undefined;
		takes = null;
		verdict = null;
		failed = ready = soundLost = voteLost = crowned = false;
		climbed = {};
		entered = [];
		heard = { a: false, b: false };
		ticket = newId();
		try {
			const next = await fetchNextDuel({
				everyday: v.everyday,
				kind: v.kind || undefined,
				judge_id: judge?.id
			});
			if (mine !== turn) return;
			pair = next;
			if (!next) return;
			const [a, b] = await Promise.all([fetchTake(next.a.take_id), fetchTake(next.b.take_id)]);
			if (mine !== turn) return;
			takes = { a, b };
			try {
				await Promise.all([loadExcerpt(next.a.take_id), loadExcerpt(next.b.take_id)]);
				if (mine === turn) ready = true;
			} catch {
				if (mine === turn) soundLost = true;
			}
		} catch {
			if (mine === turn) failed = true;
		}
	}

	/** Read the scores and the day's count again. */
	async function refresh(): Promise<void> {
		if (!judge) return;
		try {
			const [found, duels] = await Promise.all([fetchRatings(judge.id), fetchDuels(judge.id)]);
			ratings = found;
			today = doneToday(duels, new Date());
			ratingsLost = false;
		} catch {
			ratingsLost = true;
		}
	}

	async function play(side: Side): Promise<void> {
		if (!pair || !ready) return;
		if (sound.sounding === side) return sound.stop();
		try {
			if (await sound.play(side, pair[side])) heard[side] = true;
		} catch {
			soundLost = true;
		}
	}

	async function vote(outcome: DuelOutcome): Promise<void> {
		if (!pair || verdict || saving || !both) return;
		saving = true;
		voteLost = false;
		sound.stop();
		const [before, top] = [board, champion(board)];
		try {
			const scored = await createDuel({
				take_a_id: pair.a.take_id,
				take_b_id: pair.b.take_id,
				outcome,
				judge_id: judge?.id,
				client_id: ticket
			});
			for (const side of SIDES) {
				void tally[side].set(scored[`${side}_before`], { duration: 0 });
				void tally[side].set(scored[`${side}_after`]);
			}
			verdict = scored;
			// NOTE: Enter then goes on, wherever the focus was (a play button would play again)
			void tick().then(() => onward?.focus());
			await refresh();
			climbed = moves(before, board);
			entered = [scored.take_a_id, scored.take_b_id].filter(
				(id) => !before.some((rating) => rating.take_id === id)
			);
			const preferred = winner(outcome);
			crowned =
				preferred !== null &&
				champion(board) !== top &&
				champion(board) === scored[`take_${preferred}_id`];
		} catch {
			voteLost = true;
		} finally {
			saving = false;
		}
	}

	/** Take the answer just given back, and go on to another pair: this one is no longer unseen. */
	async function undo(): Promise<void> {
		if (!verdict || saving) return;
		saving = true;
		try {
			await deleteDuel(verdict.id);
			void refresh();
			void load();
		} catch {
			voteLost = true;
		} finally {
			saving = false;
		}
	}

	function onkeydown(event: KeyboardEvent): void {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const target = event.target instanceof Element ? event.target : null;
		if (target?.closest('input, textarea, select, [contenteditable]')) return;
		const key = event.key.toLowerCase();
		if (key === 'a' || key === 'b') void play(key);
		else if (key === 'arrowleft') void vote('a');
		else if (key === 'arrowright') void vote('b');
		else if (key === 'arrowdown') void vote('tie');
		else if (key === 'u') void undo();
		// NOTE: Enter on a button is that button's own; elsewhere it goes on to the next pair
		else if (key === 'enter' && verdict && !target?.closest('button, a')) void load();
		else return;
		event.preventDefault();
	}

	$effect(() => {
		const everyday = v.everyday;
		void fetchDuelPool({ everyday })
			.then((found) => (pool = found))
			.catch(() => {
				// NOTE: the page stands without the list of texts; the shell says when the API is away
			});
	});
	$effect(() => {
		// NOTE: a new pool or a new judge is a new pair
		void [v.everyday, v.kind, judge?.id];
		if (!judge) return;
		untrack(() => {
			void load();
			void refresh();
		});
	});
	$effect(() => {
		const me = app.me?.id;
		if (me === undefined) return;
		void fetchAllTakes({ person_id: me })
			.then((all) => (known = Object.fromEntries(all.map((take) => [take.id, take]))))
			.catch(() => {
				// NOTE: the list then names its takes by their score alone
			});
	});
	onDestroy(() => sound.stop());
</script>

<svelte:window {onkeydown} />

<div class="mb-3 flex flex-wrap items-center gap-2">
	<h1 class="text-2xl">{i18n.t.duel.title}</h1>
	<Help title={i18n.t.duel.title} text={[...i18n.t.duel.help, i18n.t.duel.keys]} wide />
	<div class="ms-auto flex flex-wrap items-center gap-2">
		{#if app.people.length > 1}
			<label class="flex items-center gap-1.5 text-sm">
				<span class="text-muted-foreground">{i18n.t.duel.judge}</span>
				<PersonSelect
					class="h-8"
					bind:value={() => judge?.id ?? null, (id) => (v.judge = id === null ? '' : `${id}`)}
					testid="duel-judge"
				/>
			</label>
		{/if}
		{#if kinds.length > 1}
			<select
				class="select h-8"
				aria-label={i18n.t.duel.pool}
				value={v.kind}
				onchange={(event) => (v.kind = event.currentTarget.value)}
				data-testid="duel-kind"
			>
				<option value="">{i18n.t.duel.allKinds}</option>
				{#each kinds as found (found.kind)}
					<option value={found.kind}>{i18n.t.duel.kind(kindName(found), found.takes)}</option>
				{/each}
			</select>
		{/if}
		<Button
			variant={v.everyday ? 'secondary' : 'outline'}
			size="sm"
			aria-pressed={v.everyday}
			onclick={() => (v.everyday = !v.everyday)}
			data-testid="duel-everyday"
		>
			<VoiceMark intent="habitual" />
			{i18n.t.duel.everyday}
		</Button>
		<Help title={i18n.t.duel.everyday} text={i18n.t.duel.everydayHint} align="end" />
	</div>
</div>

<div
	class="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
	style:--duel-a="var(--series-1)"
	style:--duel-b="var(--series-2)"
>
	<section data-testid="duel-arena" data-state={verdict ? 'revealed' : pair ? 'blind' : 'idle'}>
		{#if failed}
			<div data-testid="duel-failed">
				<Empty text={i18n.t.duel.failed}>
					<Button onclick={() => void load()}>{i18n.t.duel.retry}</Button>
				</Empty>
			</div>
		{:else if pair === null}
			{#if kinds.length || pool === null}
				<div data-testid="duel-none"><Empty text={i18n.t.duel.none} /></div>
			{:else}
				<div data-testid="duel-empty">
					<Empty text={i18n.t.duel.empty}>
						<Button href="/record">{i18n.t.duel.record}</Button>
					</Empty>
				</div>
			{/if}
		{:else}
			<p class="mb-3 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
				<span class="text-base font-black text-foreground" data-testid="duel-round">
					{i18n.t.duel.round((ratings?.duels ?? 0) + (verdict ? 0 : 1))}
				</span>
				{#if pair}<span>{kindName(kindOf(pair.kind))}</span>{/if}
			</p>

			<div
				class="grid items-stretch gap-x-2 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
			>
				{#each SIDES as side, index (side)}
					{@const take = verdict ? takes?.[side] : null}
					{#if index === 1}
						<div class="flex items-center justify-center gap-3 sm:flex-col">
							<span
								class="versus grid size-14 shrink-0 place-items-center rounded-full bg-foreground text-lg font-black text-background italic shadow-md"
								class:eager={both && !verdict}
								style:--hue={won ? `var(--duel-${won})` : undefined}
								class:decided={won !== null}
							>
								{#if !verdict}
									{i18n.t.duel.versus}
								{:else if won === null}
									<EqualIcon class="size-6" />
								{:else}
									<CrownIcon class="size-6" />
								{/if}
							</span>
							{#if pair && !verdict}
								<Button
									variant="outline"
									size="sm"
									disabled={!both || saving}
									onclick={() => void vote('tie')}
									data-testid="duel-tie"
								>
									<EqualIcon />
									{i18n.t.duel.tie}
								</Button>
							{:else if verdict && won === null}
								<span class="text-sm font-semibold text-muted-foreground">{i18n.t.duel.tied}</span>
							{/if}
						</div>
					{/if}
					{#if !pair}
						<div
							class="card resting min-h-[15rem] animate-pulse sm:min-h-[19rem]"
							style:--hue="var(--duel-{side})"
						>
							<span class="badge">{NAME[side]}</span>
						</div>
					{:else}
						<div
							class="card min-h-[15rem] sm:min-h-[19rem]"
							class:left={side === 'a'}
							class:right={side === 'b'}
							class:sounding={sound.sounding === side}
							class:winner={won === side}
							class:loser={won !== null && won !== side}
							style:--hue="var(--duel-{side})"
							in:fly|global={{ x: side === 'a' ? -70 : 70, duration: calm ? 0 : 340 }}
							data-testid="duel-card"
							data-side={side}
							data-won={won === side}
						>
							<span class="badge">{NAME[side]}</span>
							{#if won === side && !calm}<PawBurst />{/if}
							{#if !verdict}
								<div
									class="face flex flex-col items-center justify-center gap-4"
									out:turnFace={{ arriving: false }}
								>
									<div class="grid place-items-center text-(--hue)">
										<VoiceRing
											class="col-start-1 row-start-1"
											active={sound.sounding === side}
											progress={sound.sounding === side ? sound.progress : 0}
											heard={heard[side]}
											read={(into) => sound.sounding === side && sound.spectrum(into)}
											binHz={sound.binHz}
										/>
										<button
											type="button"
											class="col-start-1 row-start-1 grid size-[5.5rem] place-items-center rounded-full border-2 border-current bg-card shadow-md transition-transform outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-current/30 active:scale-95 disabled:opacity-50"
											disabled={!ready}
											aria-label={sound.sounding === side
												? i18n.t.duel.stop(NAME[side])
												: i18n.t.duel.play(NAME[side])}
											onclick={() => void play(side)}
											data-testid="duel-play"
											data-sounding={sound.sounding === side}
											data-heard={heard[side]}
										>
											{#if sound.sounding === side}
												<SquareIcon class="size-7 fill-current" />
											{:else}
												<PlayIcon class="size-9 translate-x-0.5 fill-current" />
											{/if}
										</button>
									</div>
									<Button
										variant={both ? 'default' : 'outline'}
										class={cn(both && 'pick')}
										disabled={!both || saving}
										onclick={() => void vote(side)}
										data-testid="duel-prefer"
									>
										{#if side === 'a'}<ArrowLeftIcon />{/if}
										{i18n.t.duel.prefer(NAME[side])}
										{#if side === 'b'}<ArrowRightIcon />{/if}
									</Button>
								</div>
							{:else if take}
								{@const points = moved(verdict, side)}
								<div
									class="face flex flex-col justify-center gap-2 text-sm"
									in:turnFace={{ arriving: true }}
									data-testid="duel-reveal"
								>
									<ExcerptPicture excerpt={pair[side]} label={i18n.t.duel.picture} />
									<div class="flex items-center justify-center gap-2">
										<Button
											size="icon-sm"
											variant={sound.sounding === side ? 'default' : 'outline'}
											class="rounded-full"
											aria-label={sound.sounding === side
												? i18n.t.duel.stop(NAME[side])
												: i18n.t.duel.play(NAME[side])}
											onclick={() => void play(side)}
											data-testid="duel-replay"
										>
											{#if sound.sounding === side}<SquareIcon
													class="fill-current"
												/>{:else}<PlayIcon class="fill-current" />{/if}
										</Button>
										<a
											class="inline-flex items-center gap-1.5 font-bold underline-offset-4 hover:underline"
											href="/takes/{take.id}"
											title={i18n.t.duel.open}
										>
											<VoiceMark intent={take.intent} />
											{fmtDateTime(take.recorded_at, i18n.locale)}
										</a>
									</div>
									<p class="text-xs text-muted-foreground">
										{[
											i18n.t.intent[take.intent],
											takes && later(takes.a, takes.b) === side ? i18n.t.duel.later : '',
											won === side ? i18n.t.duel.preferred : ''
										]
											.filter(Boolean)
											.join(' · ')}
									</p>
									<p class="tabular-nums" data-testid="duel-score">
										<span class="text-muted-foreground">{i18n.t.duel.score}</span>
										<span class="text-2xl font-black">
											{fmtNumber(tally[side].current, 0, i18n.locale)}
										</span>
										<span
											class={cn(
												'rounded-full px-1.5 py-0.5 text-xs font-bold',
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
								</div>
							{/if}
						</div>
					{/if}
				{/each}
			</div>

			<div class="mt-4 flex min-h-9 flex-wrap items-center gap-2 text-sm">
				{#if !pair}
					<p class="text-muted-foreground">{i18n.t.common.loading}</p>
				{:else if soundLost}
					<p class="text-warning" data-testid="duel-sound-lost">{i18n.t.duel.soundFailed}</p>
					<Button variant="outline" size="sm" onclick={() => void load()}>
						{i18n.t.duel.next}
					</Button>
				{:else if voteLost}
					<p class="text-warning" data-testid="duel-vote-lost">{i18n.t.duel.voteFailed}</p>
				{:else if !ready}
					<p class="text-muted-foreground">{i18n.t.duel.loading}</p>
				{:else if !verdict}
					<p class="text-muted-foreground" data-testid="duel-hint">
						{both ? i18n.t.duel.keys : i18n.t.duel.heardFirst}
					</p>
				{:else}
					<Button bind:ref={onward} onclick={() => void load()} data-testid="duel-next">
						{i18n.t.duel.next}
						<ArrowRightIcon />
					</Button>
					{#if takes}
						<Button variant="outline" href="/compare?a={takes.a.id}&b={takes.b.id}">
							{i18n.t.duel.compare}
						</Button>
					{/if}
					<Button
						variant="ghost"
						disabled={saving}
						onclick={() => void undo()}
						data-testid="duel-undo"
					>
						<UndoIcon />
						{i18n.t.duel.undo}
					</Button>
					{#if crowned}
						<span class="note bg-warning/15 text-foreground" data-testid="duel-crowned">
							<CrownIcon class="size-4 text-warning" />
							{i18n.t.duel.crowned}
						</span>
					{:else if upset(verdict)}
						<span class="note bg-primary/10 text-foreground" data-testid="duel-upset">
							<ZapIcon class="size-4 text-primary" />
							{i18n.t.duel.upset}
						</span>
					{/if}
					{#if pair.repeat}
						<span class="text-muted-foreground" data-testid="duel-repeat">{i18n.t.duel.repeat}</span
						>
					{/if}
				{/if}
			</div>

			{#if verdict && takes && rows.length}
				<div class="panel mt-3 overflow-x-auto p-3" data-testid="duel-differences">
					<h2 class="mb-1 text-sm font-bold">{i18n.t.duel.differences}</h2>
					<table class="w-full text-sm tabular-nums">
						<thead>
							<tr class="text-left text-xs text-muted-foreground">
								<th class="py-1 font-semibold"></th>
								{#each SIDES as side (side)}
									<th class="py-1 text-right font-black" style:color="var(--duel-{side})">
										{NAME[side]}
									</th>
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each rows as row (row.key)}
								<tr class="border-t">
									<td class="py-1.5 pr-2">{rowTitle(row.key)}</td>
									{#each SIDES as side (side)}
										<td class={cn('py-1.5 text-right', won === side && 'font-bold')}>
											{shown(takes[side], row)}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		{/if}
	</section>

	<aside class="space-y-3">
		<section class="panel p-3">
			<h2 class="mb-2 flex items-center gap-1 text-sm font-bold">
				{i18n.t.duel.todayTitle}
				<Help title={i18n.t.duel.todayTitle} text={i18n.t.duel.todayHelp} align="end" />
			</h2>
			<DailyPaws done={today} goal={DAILY} />
		</section>

		<section class="panel p-3" data-testid="duel-board">
			<h2 class="mb-2 flex flex-wrap items-center gap-1 text-sm font-bold">
				{i18n.t.duel.board.title}
				{#if boardKind}
					<span class="font-normal text-muted-foreground">
						{i18n.t.duel.board.of(kindName(kindOf(boardKind)))}
					</span>
				{/if}
				<Help title={i18n.t.duel.board.title} text={i18n.t.duel.board.help} align="end" />
			</h2>
			{#if ratingsLost}
				<p class="text-sm text-warning" data-testid="duel-board-lost">{i18n.t.duel.board.lost}</p>
			{:else if !board.length}
				<p class="text-sm text-muted-foreground">{i18n.t.duel.board.none}</p>
			{:else}
				<Ladder {board} {known} moved={climbed} {entered} {fresh} />
			{/if}
		</section>

		<section class="panel p-3" data-testid="duel-stats">
			<dl class="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1.5 text-sm">
				<dt class="text-muted-foreground">{i18n.t.duel.stats.duels}</dt>
				<dd class="text-right text-lg font-extrabold tabular-nums" data-stat="duels">
					{ratings ? fmtNumber(ratings.duels, 0, i18n.locale) : '–'}
				</dd>
				<dt class="flex items-center gap-1 text-muted-foreground">
					{i18n.t.duel.stats.newer}
					{#if ratings?.decided}
						<Help
							title={i18n.t.duel.stats.newer}
							text={i18n.t.duel.stats.newerHint(ratings.newer_won, ratings.decided)}
							align="end"
						/>
					{/if}
				</dt>
				<dd class="text-right text-lg font-extrabold tabular-nums" data-stat="newer">
					{newer === null ? i18n.t.duel.stats.noneYet : `${fmtNumber(newer, 0, i18n.locale)} %`}
				</dd>
				<dt class="flex items-center gap-1 text-muted-foreground">
					{i18n.t.duel.stats.steady}
					{#if ratings?.repeats}
						<Help
							title={i18n.t.duel.stats.steady}
							text={i18n.t.duel.stats.steadyHint(ratings.agreed, ratings.repeats)}
							align="end"
						/>
					{/if}
				</dt>
				<dd class="text-right text-lg font-extrabold tabular-nums" data-stat="steady">
					{steady === null ? i18n.t.duel.stats.noneYet : `${fmtNumber(steady, 0, i18n.locale)} %`}
				</dd>
			</dl>
		</section>
	</aside>
</div>

<style>
	.card {
		position: relative;
		display: grid;
		border-radius: 1.75rem;
		border: 2px solid color-mix(in oklab, var(--hue) 55%, transparent);
		background: linear-gradient(
			180deg,
			color-mix(in oklab, var(--hue) 11%, var(--card)),
			var(--card) 60%
		);
		padding: 1.5rem 1.25rem 1.25rem;
		text-align: center;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.06);
		transform: translateY(var(--lift, 0rem)) rotate(var(--lean, 0deg)) scale(var(--grow, 1));
		transition:
			transform 300ms cubic-bezier(0.2, 0.9, 0.3, 1.2),
			box-shadow 300ms ease,
			opacity 300ms ease,
			border-color 300ms ease;
	}
	.card.resting {
		opacity: 0.6;
	}
	/* NOTE: lean, lift and growth go through variables into one `transform`: */
	/* the build's minifier drops a plain `rotate: 0deg`, and turned cards stayed askew */
	@media (min-width: 40rem) {
		.card.left {
			--lean: -1deg;
		}
		.card.right {
			--lean: 1deg;
		}
	}
	.card.sounding {
		--lean: 0deg;
		--grow: 1.02;
		border-color: var(--hue);
		box-shadow:
			0 0 0 4px color-mix(in oklab, var(--hue) 22%, transparent),
			0 16px 36px -16px var(--hue);
	}
	/* NOTE: a turned card lies straight and keeps its size: a lean or a scale blurs its text */
	.card.winner {
		--lean: 0deg;
		--lift: -0.35rem;
		border-color: var(--hue);
		box-shadow:
			0 0 0 5px color-mix(in oklab, var(--hue) 30%, transparent),
			0 20px 44px -16px var(--hue);
	}
	.card.loser {
		--lean: 0deg;
		--lift: 0.4rem;
		opacity: 0.72;
		box-shadow: none;
	}
	.face {
		grid-area: 1 / 1;
		backface-visibility: hidden;
	}
	.badge {
		position: absolute;
		top: -0.9rem;
		left: 1.1rem;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 9999px;
		background: var(--hue);
		color: white;
		font-weight: 900;
		box-shadow: 0 2px 6px -1px var(--hue);
	}
	.card :global(.pick) {
		background: var(--hue);
		color: white;
	}
	.card :global(.pick:hover) {
		background: color-mix(in oklab, var(--hue) 88%, black);
	}
	.versus {
		transition:
			background-color 300ms ease,
			transform 300ms ease;
	}
	.versus.eager {
		animation: eager 1.4s ease-in-out infinite;
	}
	.versus.decided {
		background: var(--hue);
		color: white;
		transform: scale(1.08);
	}
	.note {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		border-radius: 9999px;
		padding: 0.25rem 0.75rem;
		font-weight: 700;
		animation: arrive 420ms cubic-bezier(0.2, 1.5, 0.4, 1);
	}
	@keyframes eager {
		50% {
			transform: scale(1.1) rotate(-4deg);
		}
	}
	@keyframes arrive {
		from {
			transform: translateY(0.5rem) scale(0.9);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.card,
		.versus {
			transition: none;
		}
		.versus.eager,
		.note {
			animation: none;
		}
	}
</style>
