import { describe, expect, it } from 'vitest';
import {
	BASE_FACE,
	BLINK_GAP_S,
	GESTURE_GAP_S,
	REPLY_FACES,
	createIdlePlanner
} from './idlePlanner';

/** 決まった列を繰り返す乱数（テストを毎回同じにする） */
function seeded(seed = 1) {
	let x = seed;
	return () => {
		x = (x * 16807) % 2147483647;
		return (x - 1) / 2147483646;
	};
}

function run(
	planner: ReturnType<typeof createIdlePlanner>,
	seconds: number,
	state: (t: number) => { speaking: boolean; moving: boolean } = () => ({
		speaking: false,
		moving: false
	})
) {
	const frames = [];
	for (let t = 0; t <= seconds; t += 1 / 60)
		frames.push({ t, ...planner({ now: t, ...state(t) }) });
	return frames;
}

describe('createIdlePlanner', () => {
	it('まばたきの間隔は2〜6秒（2回続けるときを除く）', () => {
		const frames = run(createIdlePlanner({ random: seeded(7) }), 120);
		const starts: number[] = [];
		frames.forEach((f, i) => {
			if (f.blink > 0 && (i === 0 || frames[i - 1].blink === 0)) starts.push(f.t);
		});
		const gaps = starts
			.slice(1)
			.map((t, i) => t - starts[i])
			.filter((gap) => gap > 0.5);
		expect(gaps.length).toBeGreaterThan(15);
		for (const gap of gaps) {
			expect(gap).toBeGreaterThanOrEqual(BLINK_GAP_S[0] - 0.5);
			expect(gap).toBeLessThanOrEqual(BLINK_GAP_S[1] + 0.05);
		}
	});

	it('しぐさは30〜60秒おきで、話している間は出ない', () => {
		const frames = run(createIdlePlanner({ random: seeded(3) }), 600);
		const times = frames.filter((f) => f.gesture).map((f) => f.t);
		expect(times.length).toBeGreaterThan(8);
		expect(times[0]).toBeGreaterThanOrEqual(GESTURE_GAP_S[0]);
		times.slice(1).forEach((t, i) => {
			expect(t - times[i]).toBeGreaterThanOrEqual(GESTURE_GAP_S[0] - 0.05);
			expect(t - times[i]).toBeLessThanOrEqual(GESTURE_GAP_S[1] + 0.05);
		});

		const speaking = run(createIdlePlanner({ random: seeded(3) }), 600, () => ({
			speaking: true,
			moving: false
		}));
		expect(speaking.some((f) => f.gesture)).toBe(false);
		const moving = run(createIdlePlanner({ random: seeded(3) }), 600, () => ({
			speaking: false,
			moving: true
		}));
		expect(moving.some((f) => f.gesture)).toBe(false);
	});

	it('視差効果を減らす設定ではしぐさを出さず、まばたきは続ける', () => {
		const frames = run(createIdlePlanner({ random: seeded(5), reducedMotion: true }), 300);
		expect(frames.some((f) => f.gesture)).toBe(false);
		expect(frames.some((f) => f.blink > 0.9)).toBe(true);
	});

	it('話していない間の表情は一定の微笑み', () => {
		const frames = run(createIdlePlanner({ random: seeded(11) }), 200);
		for (const f of frames) {
			expect(f.happy).toBeCloseTo(BASE_FACE.happy, 6);
			expect(f.relaxed).toBeCloseTo(BASE_FACE.relaxed, 6);
			expect(f.sad).toBe(0);
			expect(f.surprised).toBe(0);
		}
		expect(Math.max(...frames.map((f) => f.blink))).toBeGreaterThan(0.9);
	});

	it.each(['happy', 'surprised', 'thinking'])(
		'返事の動き（%s）が届くとその表情に寄り、話している間は保ち、終わると微笑みに戻る',
		(category) => {
			const planner = createIdlePlanner({ random: seeded(2) });
			const face = REPLY_FACES[category];
			const frames: ReturnType<typeof planner>[] = [];
			for (let i = 0; i <= 600; i++) {
				const t = i / 60;
				frames.push(
					planner({
						now: t,
						speaking: t >= 2.2 && t < 6,
						moving: t >= 2 && t < 4,
						reply: i === 120 ? category : undefined
					})
				);
			}
			const at = (t: number) => frames[Math.round(t * 60)];
			for (const key of ['happy', 'relaxed', 'sad', 'surprised'] as const) {
				expect(at(3)[key]).toBeCloseTo(face[key], 2);
				expect(at(5.9)[key]).toBeCloseTo(face[key], 2);
				expect(at(10)[key]).toBeCloseTo(BASE_FACE[key], 2);
			}
		}
	);

	it('知らないカテゴリは neutral の表情、話し始めなければ数秒で戻る', () => {
		const planner = createIdlePlanner({ random: seeded(2) });
		let frame = planner({ now: 0, speaking: false, moving: false, reply: 'custom' });
		for (let t = 1 / 60; t <= 1; t += 1 / 60)
			frame = planner({ now: t, speaking: false, moving: false });
		expect(frame.happy).toBeCloseTo(REPLY_FACES.neutral.happy, 2);
		for (let t = 1; t <= 6; t += 1 / 60)
			frame = planner({ now: t, speaking: false, moving: false });
		expect(frame.happy).toBeCloseTo(BASE_FACE.happy, 2);
	});
});
