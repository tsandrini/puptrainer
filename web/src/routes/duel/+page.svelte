<script lang="ts">
	// Voice duels: two takes of the same words, heard one after the other
	// and equally loud, with nothing shown about either until the judge has
	// said which sounds better (or that they hear no difference). Then the
	// cards turn over: which takes they were, what the answer did to their
	// scores, and what differs between them. Beside it, the takes of that
	// text by their score, and how the answers so far add up.
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import EqualIcon from '@lucide/svelte/icons/equal';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import PlayIcon from '@lucide/svelte/icons/play';
	import SquareIcon from '@lucide/svelte/icons/square';
	import UndoIcon from '@lucide/svelte/icons/undo-2';
	import { onDestroy, tick, untrack } from 'svelte';
	import {
		createDuel,
		deleteDuel,
		fetchAllTakes,
		fetchDuelPool,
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
	import { Button } from '#lib/components/ui/button/index.js';
	import {
		boardOf,
		later,
		moved,
		REVEALED,
		revealed,
		share,
		winner,
		type Side
	} from '#lib/duel.js';
	import { fmtDateTime, fmtMetric, fmtNumber, fmtSigned } from '#lib/format.js';
	import { i18n } from '#lib/i18n/index.svelte.js';
	import { player } from '#lib/player.svelte.js';
	import { newId } from '#lib/queue.svelte.js';
	import { cn } from '#lib/utils.js';
	import { ViewState } from '#lib/view.svelte.js';

	const SIDES: Side[] = ['a', 'b'];
	const NAME: Record<Side, string> = { a: 'A', b: 'B' };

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
	/** How many duels were judged since the page was opened. */
	let count = $state(0);
	let ratings = $state.raw<Ratings | null>(null);
	let ratingsLost = $state(false);
	/** The default person's takes by id, for the list of the best ones. */
	let known = $state.raw<Record<string, TakeOut>>({});

	/** The button that goes on to the next pair: it takes the focus once the cards are turned over. */
	let onward = $state<HTMLElement | null>(null);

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
	const boardTakes = $derived(board.flatMap((rating) => known[rating.take_id] ?? []));
	const newer = $derived(ratings ? share(ratings.newer_won, ratings.decided) : null);
	const steady = $derived(ratings ? share(ratings.agreed, ratings.repeats) : null);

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

	async function load(): Promise<void> {
		const mine = ++turn;
		sound.stop();
		pair = undefined;
		takes = null;
		verdict = null;
		failed = ready = soundLost = voteLost = false;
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

	async function refresh(): Promise<void> {
		if (!judge) return;
		try {
			ratings = await fetchRatings(judge.id);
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
		try {
			verdict = await createDuel({
				take_a_id: pair.a.take_id,
				take_b_id: pair.b.take_id,
				outcome,
				judge_id: judge?.id,
				client_id: ticket
			});
			count++;
			void refresh();
			// NOTE: Enter then goes on, wherever the focus was (a play button would play again)
			await tick();
			onward?.focus();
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
			count = Math.max(0, count - 1);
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

<div class="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
	<section data-testid="duel-arena" data-state={verdict ? 'revealed' : pair ? 'blind' : 'idle'}>
		{#if failed}
			<div data-testid="duel-failed">
				<Empty text={i18n.t.duel.failed}>
					<Button onclick={() => void load()}>{i18n.t.duel.retry}</Button>
				</Empty>
			</div>
		{:else if pair === undefined}
			<p class="text-muted-foreground">{i18n.t.common.loading}</p>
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
			<div class="grid items-stretch gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
				{#each SIDES as side, index (side)}
					{@const take = verdict ? takes?.[side] : null}
					{#if index === 1}
						<div class="flex items-center justify-center">
							{#if !verdict}
								<Button
									variant="outline"
									disabled={!both || saving}
									onclick={() => void vote('tie')}
									data-testid="duel-tie"
								>
									<EqualIcon />
									{i18n.t.duel.tie}
								</Button>
							{:else if won === null}
								<span class="text-sm font-semibold text-muted-foreground">{i18n.t.duel.tied}</span>
							{/if}
						</div>
					{/if}
					<div
						class={cn(
							'panel flex flex-col items-center gap-3 p-5 text-center transition-colors',
							won === side && 'border-primary ring-2 ring-primary/30'
						)}
						data-testid="duel-card"
						data-side={side}
						data-won={won === side}
					>
						<span
							class="grid size-9 place-items-center rounded-full bg-primary text-base font-black text-primary-foreground"
						>
							{NAME[side]}
						</span>
						<button
							type="button"
							class="grid size-24 place-items-center rounded-full p-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
							style:background="conic-gradient(var(--primary) {sound.sounding === side
								? sound.progress * 360
								: 0}deg, var(--muted) 0deg)"
							disabled={!ready}
							aria-label={sound.sounding === side
								? i18n.t.duel.stop(NAME[side])
								: i18n.t.duel.play(NAME[side])}
							onclick={() => void play(side)}
							data-testid="duel-play"
							data-sounding={sound.sounding === side}
							data-heard={heard[side]}
						>
							<span
								class={cn(
									'grid size-full place-items-center rounded-full border bg-card text-primary shadow-xs',
									heard[side] && sound.sounding !== side && 'text-muted-foreground'
								)}
							>
								{#if sound.sounding === side}
									<SquareIcon class="size-7 fill-current" />
								{:else}
									<PlayIcon class="size-8 translate-x-0.5 fill-current" />
								{/if}
							</span>
						</button>
						{#if !verdict}
							<Button
								variant={both ? 'default' : 'outline'}
								disabled={!both || saving}
								onclick={() => void vote(side)}
								data-testid="duel-prefer"
							>
								{#if side === 'a'}<ArrowLeftIcon />{/if}
								{i18n.t.duel.prefer(NAME[side])}
								{#if side === 'b'}<ArrowRightIcon />{/if}
							</Button>
						{:else if take}
							{@const points = moved(verdict, side)}
							<div class="space-y-1 text-sm" data-testid="duel-reveal">
								<a
									class="inline-flex items-center gap-1.5 font-bold underline-offset-4 hover:underline"
									href="/takes/{take.id}"
									title={i18n.t.duel.open}
								>
									<VoiceMark intent={take.intent} />
									{fmtDateTime(take.recorded_at, i18n.locale)}
								</a>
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
									<span class="text-lg font-extrabold">
										{fmtNumber(verdict[`${side}_after`], 0, i18n.locale)}
									</span>
									<span
										class={cn(
											'font-bold',
											points > 0 ? 'text-good' : points < 0 ? 'text-muted-foreground' : ''
										)}
									>
										{i18n.t.duel.points(fmtSigned(points, 0, i18n.locale))}
									</span>
								</p>
							</div>
						{/if}
					</div>
				{/each}
			</div>

			<div class="mt-3 flex min-h-9 flex-wrap items-center gap-2 text-sm">
				{#if soundLost}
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
									<th class="py-1 text-right font-semibold">{NAME[side]}</th>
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
		<section class="panel p-3" data-testid="duel-stats">
			<dl class="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1.5 text-sm">
				<dt class="text-muted-foreground">
					{i18n.t.duel.stats.duels}
					{#if count}
						<span class="text-xs">· {i18n.t.duel.session(count)}</span>
					{/if}
				</dt>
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

		<section class="panel p-3" data-testid="duel-board">
			<h2 class="mb-2 flex flex-wrap items-center gap-1 text-sm font-bold">
				{i18n.t.duel.board.title}
				{#if boardKind}
					<span class="font-normal text-muted-foreground">
						{i18n.t.duel.board.of(kindName(pool?.find((found) => found.kind === boardKind)))}
					</span>
				{/if}
				<Help title={i18n.t.duel.board.title} text={i18n.t.duel.board.help} align="end" />
			</h2>
			{#if ratingsLost}
				<p class="text-sm text-warning" data-testid="duel-board-lost">{i18n.t.duel.board.lost}</p>
			{:else if !board.length}
				<p class="text-sm text-muted-foreground">{i18n.t.duel.board.none}</p>
			{:else}
				<div class="max-h-[28rem] overflow-y-auto">
					<table class="w-full text-sm tabular-nums">
						<thead>
							<tr class="text-left text-xs text-muted-foreground">
								<th class="py-1 font-semibold">{i18n.t.duel.board.rank}</th>
								<th class="py-1"></th>
								<th class="py-1 font-semibold">{i18n.t.duel.board.take}</th>
								<th class="py-1 text-right font-semibold">{i18n.t.duel.board.score}</th>
								<th class="py-1 text-right font-semibold" title={i18n.t.duel.board.recordHint}>
									{i18n.t.duel.board.record}
								</th>
							</tr>
						</thead>
						<tbody>
							{#each board as rating (rating.take_id)}
								{@const take = known[rating.take_id]}
								<tr
									class={cn('border-t', rating.provisional && 'text-muted-foreground')}
									data-testid="duel-rank"
									data-take={rating.take_id}
									data-provisional={rating.provisional}
								>
									<td class="py-1.5 pr-1 font-bold">{rating.rank}</td>
									<td class="py-1.5">
										{#if take}
											<Button
												size="icon-sm"
												variant={player.holds(take.id) ? 'default' : 'ghost'}
												class="rounded-full"
												aria-label={player.sounds(take.id)
													? i18n.t.player.pause
													: i18n.t.duel.board.play}
												title={i18n.t.duel.board.play}
												onclick={() => player.toggle(take, boardTakes)}
											>
												{#if player.sounds(take.id)}<PauseIcon
														class="fill-current"
													/>{:else}<PlayIcon class="fill-current" />{/if}
											</Button>
										{/if}
									</td>
									<td class="py-1.5 pr-2">
										{#if take}
											<a
												class="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
												href="/takes/{take.id}"
											>
												<VoiceMark intent={take.intent} />
												{fmtDateTime(take.recorded_at, i18n.locale)}
											</a>
										{:else}
											{rating.take_id.slice(0, 8)}
										{/if}
									</td>
									<td class="py-1.5 text-right whitespace-nowrap">
										<span class="font-bold">{fmtNumber(rating.score, 0, i18n.locale)}</span>
										<span class="text-xs text-muted-foreground">
											±{fmtNumber(rating.spread, 0, i18n.locale)}
										</span>
										{#if rating.provisional}
											<span class="sr-only">{i18n.t.duel.board.provisional}</span>
										{/if}
									</td>
									<td class="py-1.5 text-right whitespace-nowrap">
										{rating.wins}–{rating.losses}–{rating.ties}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>
	</aside>
</div>
