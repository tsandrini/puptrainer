// Generated from the API's models by `python -m puptrainer.api.tstypes`.
// Do not edit: change the models in backend/src/puptrainer/core/schemas.py and regenerate.

/** What a judgement suggests trying next. */
export type Advice = 'above-band' | 'below-band' | 'above-note' | 'below-note' | 'unsteady' | 'effortful' | 'pitch-moved' | 'pitch-too-high' | 'not-brighter' | 'r1-unreadable' | 'whisper-same' | 'resonance-unsteady';

/** The latest analysis job of a take. */
export type AnalysisOut = {
	status: JobStatus;
	pipeline_version: string | null;
	error: string | null;
	finished_at: string | null;
};

/** A pitch band to work in. */
export type BandIn = {
	low_hz: number;
	high_hz: number;
};

/** A stored band; the newest one is the current band. */
export type BandOut = {
	low_hz: number;
	high_hz: number;
	id: number;
	created_at: string;
};

/** Which everyday takes a take is read against: how alike they are to it. */
export type Basis = 'same-text' | 'same-kind' | 'speech' | 'vowels';

/** Everything under `content/` the web app needs. */
export type Content = {
	passages: Passage[];
	protocols: Protocol[];
	skills: SkillDef[];
	exercises: Exercise[];
	routines: Routine[];
};

/** The pitch pattern of an exercise the app can play as a tone, to show its shape. */
export type Demo = 'none' | 'slide-down' | 'glide' | 'hold';

/** What an analysis found besides single numbers. */
export type Details = {
	vowels: VowelSegment[];
	segments: VowelSegment[];
	whisper: WhisperSpan[];
};

/** A microphone setup to create or update. */
export type DeviceIn = {
	name: string;
	kind?: DeviceKind;
	note?: string;
};

/** Kind of microphone. */
export type DeviceKind = 'lavalier' | 'headset' | 'desktop' | 'laptop' | 'phone' | 'other';

/** A stored microphone setup. */
export type DeviceOut = {
	name: string;
	kind: DeviceKind;
	note: string;
	id: number;
	created_at: string;
};

/** A judged duel, to store. */
export type DuelIn = {
	take_a_id: string;
	take_b_id: string;
	outcome: DuelOutcome;
	judge_id?: number | null;
	client_id?: string | null;
};

/** Takes that can meet each other in a duel: one voice, one text, one microphone setup. */
export type DuelKind = {
	kind: string;
	item: Item;
	language: string | null;
	content_ref: string | null;
	device_id: number;
	takes: number;
};

/** A stored duel. */
export type DuelOut = {
	id: number;
	created_at: string;
	take_a_id: string;
	take_b_id: string;
	outcome: DuelOutcome;
	judge_id: number;
};

/** What a judge said of two takes: the first, the second, or no preference. */
export type DuelOutcome = 'a' | 'b' | 'tie';

/** The next pair for a judge to hear. */
export type DuelPair = {
	a: DuelSide;
	b: DuelSide;
	kind: string;
	repeat: boolean;
	pool: number;
};

/** A duel just judged, with what it did to the two takes' scores for its judge. */
export type DuelScored = {
	id: number;
	created_at: string;
	take_a_id: string;
	take_b_id: string;
	outcome: DuelOutcome;
	judge_id: number;
	a_before: number;
	a_after: number;
	b_before: number;
	b_after: number;
};

/** One take of a pair to hear, and how to play it. */
export type DuelSide = {
	take_id: string;
	start_s: number;
	duration_s: number;
	gain_db: number;
};

/** Every error response. */
export type ErrorOut = {
	error: string;
};

/** How a take of an exercise went, by the exercise's rule. Computed, never stored. */
export type Evaluation = {
	exercise_ref: string;
	rule: string;
	met: boolean | null;
	measures: Measure[];
	hints: Measure[];
	problem: EvaluationProblem | null;
	strained: boolean;
	advice: Advice[];
};

/** Why a take of an exercise could not be judged. */
export type EvaluationProblem = 'not-analysed' | 'no-band' | 'no-note' | 'too-little-voice' | 'not-measured' | 'too-little-whisper' | 'unknown-exercise';

/** A drill, as data: what to do and why, how a take of it is judged, its sources. */
export type Exercise = {
	id: string;
	version: number;
	skill: Skill;
	item: Item;
	intent: Intent;
	seconds: number;
	reps: number;
	live: Live;
	demo: Demo;
	texts: Record<string, string>;
	hints: string[];
	titles: Record<string, string>;
	summaries: Record<string, string>;
	steps: Record<string, string[]>;
	sequence: SequencePart[];
	right: Record<string, string>;
	mistakes: Record<string, string[]>;
	why: Record<string, string>;
	safety: Record<string, string>;
	rule: NoRule | PitchBandRule | PitchHoldRule | MetricRule | StepsRule | WhisperRule;
	sources: Source[];
};

/** How the voice feels at the start of a session. */
export type Feel = 'fresh' | 'normal' | 'tired' | 'hoarse';

/** Liveness and queue state. */
export type Health = {
	status: string;
	version: string;
	pending_jobs: number;
	worker_seen_s: number | null;
	pipeline_version: string | null;
};

/** Which voice a take was spoken in. */
export type Intent = 'habitual' | 'attempt' | 'drill';

/** What a take contains. */
export type Item = 'vowels' | 'glide' | 'sustain' | 'phrase' | 'passage' | 'free' | 'other';

/** State of an analysis job. */
export type JobStatus = 'pending' | 'claimed' | 'done' | 'failed';

/** What the recording screen shows while an exercise is recorded. */
export type Live = 'none' | 'pitch' | 'formants' | 'whisper';

/** What the web app sends to sign in. */
export type Login = {
	token: string;
};

/** One number a judgement rests on, with what it was held against. */
export type Measure = {
	key: string;
	value: number;
	low: number | null;
	high: number | null;
	met: boolean | null;
};

/** A measure of the evaluation or of a reading, with its texts. */
export type MeasureDef = {
	key: string;
	unit: string;
	decimals: number;
	titles: Record<string, string>;
	descriptions: Record<string, string>;
	zones: Zone[];
};

/** One metric of the registry. */
export type MetricDef = {
	key: string;
	unit: string;
	decimals: number;
	group: MetricGroup;
	items: Item[] | null;
	titles: Record<string, string>;
	descriptions: Record<string, string>;
	notes: Record<string, string>;
	relates: Record<string, string>;
};

/** What a metric is about. */
export type MetricGroup = 'recording' | 'pitch' | 'resonance' | 'quality' | 'range';

/** A take judged by one metric of the registry against a fixed limit. */
export type MetricRule = {
	kind: 'metric';
	key: string;
	below: number | null;
	above: number | null;
};

/** Takes are not judged; the exercise shows its hints only. */
export type NoRule = {
	kind: 'none';
};

/** A reading passage. Its text is frozen once takes exist for a version. */
export type Passage = {
	id: string;
	language: string;
	version: number;
	title: string;
	text: string;
};

/** Someone whose voice is recorded, to create or update. */
export type PersonIn = {
	name: string;
	note?: string;
};

/** A stored person. */
export type PersonOut = {
	name: string;
	note: string;
	id: number;
	is_default: boolean;
	created_at: string;
	take_count: number;
};

/** Speech judged by how much of its voiced time lies inside the target band. */
export type PitchBandRule = {
	kind: 'pitch_band';
	min_share_pct: number;
	above_ok: boolean;
};

/** A held note judged by how long it stays steady inside the band, or on a note. */
export type PitchHoldRule = {
	kind: 'pitch_hold';
	at: 'band' | 'note';
	min_hold_s: number;
	tolerance_cents: number;
	spread_cents: number;
};

/** A practice session as the web app writes it (whole, idempotently). */
export type PracticeIn = {
	routine_ref?: string | null;
	language?: string | null;
	started_at: string;
	ended_at?: string | null;
	feel_start?: Feel | null;
	comfort_end?: number | null;
	lasting_tension?: boolean | null;
	note?: string;
};

/** A stored practice session with a summary of its takes. */
export type PracticeOut = {
	routine_ref: string | null;
	language: string | null;
	started_at: string;
	ended_at: string | null;
	feel_start: Feel | null;
	comfort_end: number | null;
	lasting_tension: boolean | null;
	note: string;
	id: string;
	take_count: number;
	last_take_at: string | null;
};

/** A fixed sequence of takes, e.g. the baseline. */
export type Protocol = {
	id: string;
	titles: Record<string, string>;
	items: ProtocolItem[];
};

/** One step of a recording protocol. */
export type ProtocolItem = {
	key: string;
	item: Item;
	language: string | null;
	content_ref: string | null;
	titles: Record<string, string>;
	instructions: Record<string, string>;
	seconds: number;
};

/** Where a take stands after its duels. */
export type Rating = {
	take_id: string;
	kind: string;
	score: number;
	spread: number;
	games: number;
	wins: number;
	losses: number;
	ties: number;
	provisional: boolean;
	rank: number;
};

/** The scores of every take that was in a duel. Computed, never stored. */
export type Ratings = {
	judge_id: number | null;
	duels: number;
	ratings: Rating[];
	repeats: number;
	agreed: number;
	decided: number;
	newer_won: number;
};

/** A take read against the learner's own everyday voice. Computed, never stored. */
export type Reading = {
	basis: Basis;
	takes: number;
	shifts: Shift[];
	notes: ReadingNote[];
};

/** What a reading says in words: where the resonance sits, and what it cost. */
export type ReadingNote = 'everyday' | 'darker' | 'brighter' | 'typical' | 'beyond' | 'r1-unreadable' | 'lighter' | 'heavier' | 'thin' | 'quieter' | 'less-clear';

/** The learner's everyday voice for one kind of take on one microphone setup. */
export type Reference = {
	basis: Basis;
	take_ids: string[];
	pitch_hz: number | null;
	formants_hz: number[];
	vowels: Record<string, number[]>;
};

/** Answer to a request to analyse takes again. */
export type Requeued = {
	queued: number;
};

/** A guided session: exercises in order. */
export type Routine = {
	id: string;
	version: number;
	minutes: number;
	titles: Record<string, string>;
	summaries: Record<string, string>;
	steps: RoutineStep[];
	sources: Source[];
};

/** One step of a routine. */
export type RoutineStep = {
	exercise: string;
	reps: number | null;
};

/** One part of what a take of an exercise contains, for the picture of its order. */
export type SequencePart = {
	labels: Record<string, string>;
	seconds: number | null;
	pause: boolean;
};

/** Evenly spaced values over a take, e.g. its pitch contour. */
export type Series = {
	start_s: number;
	step_s: number;
	values: (number | null)[];
};

/** Whether this API asks for a token, and whether the caller has given it. */
export type SessionOut = {
	login_required: boolean;
	signed_in: boolean;
};

/** One number of a take against the learner's own everyday voice. */
export type Shift = {
	key: string;
	value: number;
	everyday: number | null;
	wobble: number | null;
};

/** What an exercise trains, on the curriculum's spine. */
export type Skill = 'warm-up' | 'pitch-weight' | 'resonance' | 'clarity' | 'carry-over';

/** A skill as the app explains it. */
export type SkillDef = {
	key: Skill;
	titles: Record<string, string>;
	descriptions: Record<string, string>;
	aliases: string[];
};

/** Where an exercise or a routine comes from. */
export type Source = {
	author: string;
	title: string;
	url: string;
};

/** Held sounds read against the first of them, while the pitch stays put. */
export type StepsRule = {
	kind: 'steps';
	count: number;
	max_drift_st: number;
	min_bright_pct: number;
};

/** The labels of a take being uploaded. */
export type TakeMeta = {
	device_id: number;
	person_id?: number | null;
	item: Item;
	intent: Intent;
	language?: string | null;
	content_ref?: string | null;
	recorded_at?: string | null;
	note?: string;
	client_id?: string | null;
	session_id?: string | null;
	exercise_ref?: string | null;
	target?: Target | null;
	comfort?: number | null;
};

/** A stored take with its labels, its analysis state and its metrics. */
export type TakeOut = {
	id: string;
	created_at: string;
	recorded_at: string;
	device_id: number;
	device_name: string;
	person_id: number;
	item: Item;
	intent: Intent;
	language: string | null;
	content_ref: string | null;
	note: string;
	original_name: string;
	sha256: string;
	sample_rate: number;
	channels: number;
	duration_s: number;
	analysis: AnalysisOut | null;
	metrics: Record<string, number>;
	details: Details;
	series: string[];
	client_id: string | null;
	session_id: string | null;
	exercise_ref: string | null;
	target: Target | null;
	comfort: number | null;
	evaluation: Evaluation | null;
	reading: Reading | null;
};

/** Labels of a take to change; unset fields stay as they are. */
export type TakePatch = {
	device_id?: number | null;
	person_id?: number | null;
	item?: Item | null;
	intent?: Intent | null;
	language?: string | null;
	content_ref?: string | null;
	recorded_at?: string | null;
	note?: string | null;
	comfort?: number | null;
};

/** What a practice take was recorded against. */
export type Target = {
	band_low_hz: number;
	band_high_hz: number;
	note_hz: number | null;
};

/** A take moment by moment, ready to draw. Computed from its stored series, never stored. */
export type Trace = {
	start_s: number;
	step_s: number;
	rows: TraceRow[];
	r1_unreadable: boolean[];
	zero: TraceZero | null;
	spans: TraceSpan[];
};

/** One measure of a take over time. */
export type TraceRow = {
	key: string;
	values: (number | null)[];
};

/** A stretch of a take that is one thing: a held sound, or a run of whispered seconds. */
export type TraceSpan = {
	start_s: number;
	end_s: number;
	kind: 'held' | 'whisper';
};

/** What the resonance rows of a trace are counted from. */
export type TraceZero = 'first-sound' | 'first-whisper';

/** One sustained vowel, or held sound, found in a take. */
export type VowelSegment = {
	start_s: number;
	duration_s: number;
	vowel: string | null;
	pitch_hz: number;
	formants_hz: number[];
	cpps_db: number;
	hnr_db: number;
	h1h2_db: number | null;
	r1_unreadable_pct: number | null;
	formant_spread_pct: number | null;
};

/** A whispered slide read against its own start: did the resonances move. */
export type WhisperRule = {
	kind: 'whisper';
	lead: number;
	min_r1_pct: number;
	min_bright_pct: number;
};

/** A stretch of a take that sounds without a voice: a whisper. */
export type WhisperSpan = {
	start_s: number;
	duration_s: number;
	formants_hz: number[];
};

/** A stretch of a measure's scale with a meaning, drawn on its strip. */
export type Zone = {
	key: string;
	low: number | null;
	high: number | null;
	titles: Record<string, string>;
};
