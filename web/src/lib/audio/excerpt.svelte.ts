// A stretch of a take, played at a given loudness: what a duel hears. Any
// part of a decoded recording starts at once, and both takes of a pair can
// be brought to the same level, up as well as down (an <audio> element
// can only turn down). One excerpt sounds at a time, and it takes the
// floor from the dock like any player.

import { audioContext, loadExcerpt } from './excerpt.js';
import { claimSound, releaseSound } from './focus.js';

/** What to play: which take, from where, for how long, how much louder or softer. */
export type Excerpt = { take_id: string; start_s: number; duration_s: number; gain_db: number };

const FADE_S = 0.015;

/** Plays excerpts one at a time and says which one sounds and how far it is. */
export class ExcerptPlayer {
	/** The key of the excerpt that sounds; null in silence. */
	sounding = $state<string | null>(null);
	/** How far through it the playback is, 0 to 1. */
	progress = $state(0);

	#owner = Symbol('excerpt');
	#source: AudioBufferSourceNode | null = null;
	#frame = 0;
	/** What the excerpt that sounds looks like from moment to moment, for a picture of it. */
	#meter: AnalyserNode | null = null;
	/** The newest call of `play`: an older one that is still loading gives way to it. */
	#call = 0;

	/**
	 * Play an excerpt from its start; whatever sounded before stops.
	 *
	 * @param key what to call it in `sounding` (a side of the pair)
	 * @param excerpt what to play
	 * @returns whether it started: false when another `play` or a `stop` came in while
	 *   the recording was still loading; rejects when the recording cannot be loaded
	 */
	async play(key: string, excerpt: Excerpt): Promise<boolean> {
		this.stop();
		const call = this.#call;
		const buffer = await loadExcerpt(excerpt.take_id);
		const audio = audioContext();
		if (audio.state === 'suspended') await audio.resume();
		if (call !== this.#call) return false;
		const start = Math.min(Math.max(0, excerpt.start_s), Math.max(0, buffer.duration - 0.05));
		const length = Math.min(excerpt.duration_s, buffer.duration - start);
		const level = 10 ** (excerpt.gain_db / 20);
		const gain = audio.createGain();
		const begin = audio.currentTime + 0.02;
		gain.gain.setValueAtTime(0, begin);
		gain.gain.linearRampToValueAtTime(level, begin + FADE_S);
		gain.gain.setValueAtTime(level, begin + Math.max(FADE_S, length - FADE_S));
		gain.gain.linearRampToValueAtTime(0, begin + length);
		const source = audio.createBufferSource();
		source.buffer = buffer;
		this.#meter ??= new AnalyserNode(audio, { fftSize: 2048, smoothingTimeConstant: 0.78 });
		source.connect(gain).connect(this.#meter).connect(audio.destination);
		source.onended = () => {
			if (this.#source === source) this.#finish();
		};
		source.start(begin, start, length);
		this.#source = source;
		this.sounding = key;
		this.progress = 0;
		claimSound(this.#owner, () => this.stop());
		const tick = () => {
			if (this.#source !== source) return;
			this.progress = Math.min(1, Math.max(0, (audio.currentTime - begin) / length));
			this.#frame = requestAnimationFrame(tick);
		};
		this.#frame = requestAnimationFrame(tick);
		return true;
	}

	/**
	 * The spectrum of what sounds right now, for a live picture.
	 *
	 * @param into where the levels go: a byte per frequency bin from 0 Hz upwards, 0 for
	 *   silence to 255 for the loudest; `binHz` apart
	 * @returns false when nothing sounds (then `into` is left as it was)
	 */
	spectrum(into: Uint8Array<ArrayBuffer>): boolean {
		if (!this.#meter || this.sounding === null) return false;
		this.#meter.getByteFrequencyData(into);
		return true;
	}

	/** How far apart the bins of `spectrum` lie, in Hz; 0 before anything has played. */
	get binHz(): number {
		return this.#meter ? this.#meter.context.sampleRate / this.#meter.fftSize : 0;
	}

	/** Silence. */
	stop(): void {
		this.#call++;
		const source = this.#source;
		if (!source) return;
		this.#finish();
		try {
			source.stop();
		} catch {
			// NOTE: a source that never started cannot be stopped
		}
	}

	#finish(): void {
		cancelAnimationFrame(this.#frame);
		this.#source = null;
		this.sounding = null;
		this.progress = 0;
		releaseSound(this.#owner);
	}
}
