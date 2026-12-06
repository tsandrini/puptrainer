// The recordings a duel plays from: fetched and decoded once each, so that
// either take of a pair starts the moment it is asked for.

import { api } from '#lib/api/client.js';

/** Decoded recordings kept at hand: a pair, and the pair before it. */
const KEEP = 4;

let context: AudioContext | null = null;
const decoded = new Map<string, Promise<AudioBuffer>>();

/** The one audio context excerpts are decoded for and played through. */
export function audioContext(): AudioContext {
	context ??= new AudioContext();
	return context;
}

/** Fetch and decode a take's recording; asked again, the same answer comes back. */
export function loadExcerpt(takeId: string): Promise<AudioBuffer> {
	const known = decoded.get(takeId);
	if (known) return known;
	const audio = audioContext();
	const found = api(`takes/${encodeURIComponent(takeId)}/audio`)
		.then((response) => response.arrayBuffer())
		.then((bytes) => audio.decodeAudioData(bytes));
	decoded.set(takeId, found);
	// NOTE: a failed load is not kept: the next try fetches again
	found.catch(() => decoded.delete(takeId));
	for (const key of [...decoded.keys()].slice(0, Math.max(0, decoded.size - KEEP))) {
		decoded.delete(key);
	}
	return found;
}
