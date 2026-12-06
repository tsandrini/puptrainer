// The API's endpoints, one typed function each. The types are generated
// from the backend's models (`python -m puptrainer.api.tstypes`).

import { api, getJson, patchJson, postJson, putJson, query } from './client.js';
import type {
	BandIn,
	BandOut,
	Content,
	DeviceIn,
	DeviceOut,
	DuelIn,
	DuelKind,
	DuelOut,
	DuelPair,
	DuelScored,
	Health,
	MeasureDef,
	MetricDef,
	PersonIn,
	PersonOut,
	PracticeIn,
	PracticeOut,
	Ratings,
	Reference,
	Requeued,
	Series,
	SessionOut,
	TakeMeta,
	TakeOut,
	TakePatch,
	Trace
} from './types.js';

export type * from './types.js';

export const fetchSession = () => getJson<SessionOut>('session');
/** Signs in with the access token; the API answers with a session cookie. */
export const login = (token: string) =>
	api('login', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ token })
	});
export const logout = () => api('logout', { method: 'POST' });

export const fetchHealth = () => getJson<Health>('health');
export const fetchContent = () => getJson<Content>('content');
export const fetchMetrics = () => getJson<MetricDef[]>('metrics');
export const fetchMeasures = () => getJson<MeasureDef[]>('measures');

/** Every pitch band set so far, the current one first. */
export const fetchBands = () => getJson<BandOut[]>('bands');
export const createBand = (body: BandIn) => postJson<BandOut>('bands', body);

/** The everyday voice a take of this kind on this setup is read against; null without one. */
export const fetchReference = (kind: {
	device_id: number;
	item: string;
	language?: string | null;
	content_ref?: string | null;
}) => getJson<Reference | null>(`reference${query(kind)}`);

/** Practice sessions, the newest first. */
export const fetchPracticeList = () => getJson<PracticeOut[]>('practice');
export const fetchPractice = (id: string) =>
	getJson<PracticeOut>(`practice/${encodeURIComponent(id)}`);
/** Writes a whole practice session; writing it again changes nothing. */
export const putPractice = (id: string, body: PracticeIn) =>
	putJson<PracticeOut>(`practice/${encodeURIComponent(id)}`, body);
export const deletePractice = (id: string) =>
	api(`practice/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const fetchDevices = () => getJson<DeviceOut[]>('devices');
export const createDevice = (body: DeviceIn) => postJson<DeviceOut>('devices', body);
export const updateDevice = (id: number, body: DeviceIn) =>
	putJson<DeviceOut>(`devices/${id}`, body);

/** Everyone whose voice is here, the default person first. */
export const fetchPeople = () => getJson<PersonOut[]>('people');
export const createPerson = (body: PersonIn) => postJson<PersonOut>('people', body);
export const updatePerson = (id: number, body: PersonIn) =>
	putJson<PersonOut>(`people/${id}`, body);
/** Makes a person the default one: from then on the baseline is their everyday voice. */
export const makeDefaultPerson = (id: number) => postJson<PersonOut[]>(`people/${id}/default`, {});
/** Deletes a person; one with takes only together with them and their recordings. */
export const deletePerson = (id: number, withTakes: boolean) =>
	api(`people/${id}${query({ takes: withTakes ? 'true' : undefined })}`, { method: 'DELETE' });

/** Which takes may meet in a duel: whose voice, with the everyday voice or not, recorded when. */
export type DuelPool = {
	person_id?: number;
	everyday?: boolean;
	/** Recorded at or after this moment (ISO). */
	since?: string;
	/** Recorded at or before this moment (ISO). */
	until?: string;
};
const poolQuery = (pool: DuelPool) => ({ ...pool, everyday: pool.everyday ? 'true' : undefined });

/** The kinds of take a pool holds (one voice, text and microphone each), the largest first. */
export const fetchDuelPool = (pool: DuelPool = {}) =>
	getJson<DuelKind[]>(`duels/pool${query(poolQuery(pool))}`);
/** The next pair for a judge to hear; null when no two takes of the pool can meet now. */
export const fetchNextDuel = (pool: DuelPool & { judge_id?: number; kind?: string } = {}) =>
	getJson<DuelPair | null>(`duels/next${query(poolQuery(pool))}`);
/** Stores a judged duel; a retry with the same `client_id` stores nothing twice. */
export const createDuel = (body: DuelIn) => postJson<DuelScored>('duels', body);
/** The duels judged so far, the newest first. */
export const fetchDuels = (judgeId?: number) =>
	getJson<DuelOut[]>(`duels${query({ judge_id: judgeId })}`);
/** Takes a duel back. */
export const deleteDuel = (id: number) => api(`duels/${id}`, { method: 'DELETE' });
/** Every duelled take's score, best first: one judge's, or everyone's together. */
export const fetchRatings = (judgeId?: number) =>
	getJson<Ratings>(`ratings${query({ judge_id: judgeId })}`);

export type TakeFilter = {
	item?: string;
	intent?: string;
	language?: string;
	device_id?: number;
	person_id?: number;
	session_id?: string;
	/** Recorded at or after this moment (ISO). */
	since?: string;
	/** Recorded at or before this moment (ISO). */
	until?: string;
	limit?: number;
	offset?: number;
};

export const fetchTakes = (filter: TakeFilter = {}) => getJson<TakeOut[]>(`takes${query(filter)}`);

/** Every take a filter matches, however many: the list comes in pages. */
export async function fetchAllTakes(filter: TakeFilter = {}): Promise<TakeOut[]> {
	const PAGE = 500;
	const all: TakeOut[] = [];
	for (;;) {
		const page = await fetchTakes({ ...filter, limit: PAGE, offset: all.length });
		all.push(...page);
		if (page.length < PAGE) return all;
	}
}
export const fetchTake = (id: string) => getJson<TakeOut>(`takes/${encodeURIComponent(id)}`);
export const updateTake = (id: string, body: TakePatch) =>
	patchJson<TakeOut>(`takes/${encodeURIComponent(id)}`, body);
export const deleteTake = (id: string) =>
	api(`takes/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const analyseTake = (id: string) =>
	postJson<TakeOut>(`takes/${encodeURIComponent(id)}/analysis`, {});
export const takeAudioUrl = (id: string) => `/api/v1/takes/${encodeURIComponent(id)}/audio`;
export const fetchTrace = (id: string) => getJson<Trace>(`takes/${encodeURIComponent(id)}/trace`);
export const fetchSeries = (id: string, key: string) =>
	getJson<Series>(`takes/${encodeURIComponent(id)}/series/${encodeURIComponent(key)}`);

/** Queues takes for analysis again: those not analysed by `pipelineVersion`, or all of them. */
export const requeueAnalysis = (pipelineVersion?: string | null) =>
	postJson<Requeued>(`analysis/requeue${query({ pipeline_version: pipelineVersion })}`, {});

/** Uploads a recording (WAV or FLAC) with its labels. */
export async function createTake(file: Blob, meta: TakeMeta, name: string): Promise<TakeOut> {
	const form = new FormData();
	form.append('file', file, name);
	form.append('meta', JSON.stringify(meta));
	return (await api('takes', { method: 'POST', body: form })).json();
}
