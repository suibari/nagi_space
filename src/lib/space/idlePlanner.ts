/**
 * まばたき・表情・待機中のしぐさの計画（BOT-05・BOT-12）。描画の毎フレームに時刻を渡すと、
 * その時刻の表情の値と、しぐさを始めるかを返す。乱数と時刻を外から渡せるので単体テストできる。
 */

export const BLINK_GAP_S: [number, number] = [2, 6];
export const BLINK_LENGTH_S = 0.15;
const DOUBLE_BLINK_CHANCE = 0.2;
const DOUBLE_BLINK_GAP_S = 0.25;
export const GESTURE_GAP_S: [number, number] = [30, 60];

export type Face = { happy: number; relaxed: number; sad: number; surprised: number };

export const BASE_FACE: Face = { happy: 0.15, relaxed: 0.15, sad: 0, surprised: 0 };
/** 返事の動きのカテゴリごとの表情。convo の web/static/avatar.js の MOODS と同じ値にして、同じ返事で同じ顔にする */
export const REPLY_FACES: Record<string, Face> = {
	neutral: { happy: 0.2, relaxed: 0, sad: 0, surprised: 0 },
	happy: { happy: 0.6, relaxed: 0, sad: 0, surprised: 0 },
	dance: { happy: 0.8, relaxed: 0, sad: 0, surprised: 0 },
	encouraging: { happy: 0.45, relaxed: 0, sad: 0, surprised: 0 },
	greeting: { happy: 0.5, relaxed: 0, sad: 0, surprised: 0 },
	surprised: { happy: 0, relaxed: 0, sad: 0, surprised: 0.7 },
	thinking: { happy: 0, relaxed: 0.15, sad: 0.2, surprised: 0 }
};
/** 表情を寄せる速さ（時定数、秒）。戻るときはゆっくり */
const FACE_IN_S = 0.1;
const FACE_OUT_S = 0.35;
/** 返事の動きが届いても話し始めず動きもしないとき（その種類の動きが無いなど）、この秒数で戻す */
const REPLY_START_LIMIT_S = 3;

export type IdleFrame = Face & {
	blink: number;
	/** この時刻にしぐさを1つ始める */
	gesture: boolean;
};

export type IdleInput = {
	/** 秒 */
	now: number;
	speaking: boolean;
	/** 返事の動きやしぐさを流している間 */
	moving: boolean;
	/** このフレームで返事の動きが届いたときだけ、そのカテゴリ */
	reply?: string;
};

export function createIdlePlanner(
	options: { random?: () => number; reducedMotion?: boolean } = {}
) {
	const random = options.random ?? Math.random;
	const between = ([min, max]: [number, number]) => min + random() * (max - min);
	let last: number | undefined;
	let nextBlink = 0;
	let blinkAt = Number.NEGATIVE_INFINITY;
	let secondBlinkAt = Number.NEGATIVE_INFINITY;
	let nextGesture = 0;
	let face: Face = { ...BASE_FACE };
	let replyFace: Face | undefined;
	/** 返事が届いてから、話すか動くのを一度でも見たか（届いた直後に戻ってしまわないように） */
	let replyStarted = false;
	let replyAt = 0;

	const pulse = (now: number, at: number, length: number) => {
		const t = (now - at) / length;
		return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
	};

	return function step({ now, speaking, moving, reply }: IdleInput): IdleFrame {
		if (last === undefined) {
			last = now;
			nextBlink = now + between(BLINK_GAP_S);
			nextGesture = now + between(GESTURE_GAP_S);
		}
		const dt = Math.max(0, now - last);
		last = now;

		// まばたき（ときどき2回続ける）
		if (now >= nextBlink) {
			blinkAt = now;
			secondBlinkAt =
				random() < DOUBLE_BLINK_CHANCE ? now + DOUBLE_BLINK_GAP_S : Number.NEGATIVE_INFINITY;
			nextBlink = now + between(BLINK_GAP_S);
		}
		let blink = Math.max(
			pulse(now, blinkAt, BLINK_LENGTH_S),
			pulse(now, secondBlinkAt, BLINK_LENGTH_S)
		);

		if (reply !== undefined) {
			replyFace = REPLY_FACES[reply] ?? REPLY_FACES.neutral;
			replyStarted = false;
			replyAt = now;
		}
		if (replyFace) {
			if (speaking || moving) replyStarted = true;
			else if (replyStarted || now - replyAt > REPLY_START_LIMIT_S) replyFace = undefined;
		}
		const target = replyFace ?? BASE_FACE;
		const k = 1 - Math.exp(-dt / (replyFace ? FACE_IN_S : FACE_OUT_S));
		face = {
			happy: face.happy + (target.happy - face.happy) * k,
			relaxed: face.relaxed + (target.relaxed - face.relaxed) * k,
			sad: face.sad + (target.sad - face.sad) * k,
			surprised: face.surprised + (target.surprised - face.surprised) * k
		};
		// 笑顔で細くなった目にまばたきを重ねると潰れすぎる。ふだんの微笑みでは弱めない
		const eyes = face.happy + face.relaxed - (BASE_FACE.happy + BASE_FACE.relaxed);
		blink *= 1 - Math.min(1, Math.max(0, eyes));

		// しぐさは話していない状態が続いたときだけ。話したり動いたりしたら数え直す
		let gesture = false;
		if (speaking || moving) {
			nextGesture = Math.max(nextGesture, now + between(GESTURE_GAP_S));
		} else if (now >= nextGesture) {
			gesture = !options.reducedMotion;
			nextGesture = now + between(GESTURE_GAP_S);
		}
		return { ...face, blink, gesture };
	};
}
