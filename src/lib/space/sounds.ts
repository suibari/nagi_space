/**
 * Space 画面の効果音（SOUND-01〜03）。音の素材は持たず、Web Audio API で短い音を合成する。
 * マイクや LiveKit の音声の経路には一切つながない。
 */
export type SoundKind = 'join' | 'comment' | 'reaction' | 'request' | 'offer';

const STORAGE_KEY = 'nagi-space.sounds';
const THROTTLE_MS = 2000;
/** E2E が鳴らす判断を見るための DOM イベント（音が出せない環境でも出す） */
export const SOUND_EVENT = 'nagi-space:sound';

type Tone = { freq: number; duration: number; type: OscillatorType };
const TONES: Record<SoundKind, Tone[]> = {
	join: [
		{ freq: 660, duration: 0.09, type: 'sine' },
		{ freq: 880, duration: 0.12, type: 'sine' }
	],
	comment: [{ freq: 880, duration: 0.08, type: 'triangle' }],
	reaction: [{ freq: 1320, duration: 0.06, type: 'sine' }],
	request: [
		{ freq: 784, duration: 0.1, type: 'triangle' },
		{ freq: 988, duration: 0.1, type: 'triangle' },
		{ freq: 1175, duration: 0.14, type: 'triangle' }
	],
	offer: [
		{ freq: 988, duration: 0.12, type: 'triangle' },
		{ freq: 1319, duration: 0.18, type: 'triangle' }
	]
};

export function readSoundsEnabled(storage: Pick<Storage, 'getItem'> | undefined): boolean {
	try {
		return storage?.getItem(STORAGE_KEY) !== 'off';
	} catch {
		return true;
	}
}

export function writeSoundsEnabled(
	storage: Pick<Storage, 'setItem' | 'removeItem'> | undefined,
	enabled: boolean
): void {
	try {
		if (enabled) storage?.removeItem(STORAGE_KEY);
		else storage?.setItem(STORAGE_KEY, 'off');
	} catch {
		/* 記憶できなくても、画面を開いている間は選んだ状態で続ける */
	}
}

export type SoundOptions = {
	enabled: boolean;
	now?: () => number;
	/** 利用者の操作のあとで作る（自動再生の制限）。テストでは差し替える */
	createContext?: () => AudioContext | undefined;
	onPlay?: (kind: SoundKind) => void;
};

export class SoundPlayer {
	enabled: boolean;
	readonly #now: () => number;
	readonly #createContext: () => AudioContext | undefined;
	readonly #onPlay?: (kind: SoundKind) => void;
	readonly #last = new Map<SoundKind, number>();
	#context: AudioContext | undefined;

	constructor(options: SoundOptions) {
		this.enabled = options.enabled;
		this.#now = options.now ?? (() => Date.now());
		this.#createContext = options.createContext ?? defaultContext;
		this.#onPlay = options.onPlay;
	}

	/** 利用者の操作（押す・キー入力）のたびに呼び、音を出せる状態にしておく。 */
	unlock(): void {
		try {
			this.#context ??= this.#createContext();
			if (this.#context?.state === 'suspended') void this.#context.resume().catch(() => {});
		} catch {
			this.#context = undefined;
		}
	}

	/** 鳴らしたら true。オフ・間引き中は false。音を出せない環境では黙って飛ばす（SOUND-02）。 */
	play(kind: SoundKind): boolean {
		if (!this.enabled) return false;
		const now = this.#now();
		const last = this.#last.get(kind);
		if (last !== undefined && now - last < THROTTLE_MS) return false;
		this.#last.set(kind, now);
		this.#onPlay?.(kind);
		const context = this.#context;
		if (!context || context.state !== 'running') return true;
		try {
			let at = context.currentTime;
			for (const tone of TONES[kind]) {
				const oscillator = context.createOscillator();
				const gain = context.createGain();
				oscillator.type = tone.type;
				oscillator.frequency.value = tone.freq;
				gain.gain.setValueAtTime(0.0001, at);
				gain.gain.exponentialRampToValueAtTime(0.08, at + 0.01);
				gain.gain.exponentialRampToValueAtTime(0.0001, at + tone.duration);
				oscillator.connect(gain).connect(context.destination);
				oscillator.start(at);
				oscillator.stop(at + tone.duration + 0.02);
				at += tone.duration * 0.85;
			}
		} catch {
			/* 音を出せなくても画面の操作は妨げない */
		}
		return true;
	}

	close(): void {
		void this.#context?.close().catch(() => {});
		this.#context = undefined;
	}
}

function defaultContext(): AudioContext | undefined {
	return typeof AudioContext === 'undefined' ? undefined : new AudioContext();
}

const REJOIN_WINDOW_MS = 30_000;

/**
 * 入室の音を鳴らすかを決める（SOUND-01・02）。字幕の space-agent、自分の接続が済む前からいた人、
 * 一時的な切断から戻った人（PART-08）では鳴らさない。
 */
export class JoinFilter {
	#ready = false;
	readonly #leftAt = new Map<string, number>();

	constructor(private readonly now: () => number = () => Date.now()) {}

	/** 自分の接続が済んだら呼ぶ。それまでに届いた入室は数えない。 */
	ready(): void {
		this.#ready = true;
	}

	left(identity: string): void {
		this.#leftAt.set(identity, this.now());
	}

	shouldSound(identity: string): boolean {
		if (!this.#ready || identity.startsWith('agent:')) return false;
		const leftAt = this.#leftAt.get(identity);
		this.#leftAt.delete(identity);
		return leftAt === undefined || this.now() - leftAt >= REJOIN_WINDOW_MS;
	}
}
