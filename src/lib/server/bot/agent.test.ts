import { describe, expect, it, vi } from 'vitest';
import type { BotUsageStore } from '../ops/botUsage';
import type { KeyValueStore } from '../store/types';
import { CAPACITY_KEY } from './capacity';
import {
	agentToken,
	isAgentRequest,
	parseAgentReport,
	recordAgentReport,
	sampleWeight
} from './agent';

describe('isAgentRequest', () => {
	it('共有の秘密が一致したときだけ通す', () => {
		expect(isAgentRequest('Bearer s3cret', 's3cret')).toBe(true);
		expect(isAgentRequest('Bearer wrong', 's3cret')).toBe(false);
		expect(isAgentRequest('Bearer s3cre', 's3cret')).toBe(false);
		expect(isAgentRequest(null, 's3cret')).toBe(false);
		// 秘密が設定されていなければ誰も通さない
		expect(isAgentRequest('Bearer ', undefined)).toBe(false);
	});
});

describe('parseAgentReport', () => {
	it('botたんと字幕の空きを受け取る', () => {
		expect(parseAgentReport({ bot: { free: 1, max: 2 }, captions: { free: 5, max: 6 } })).toEqual({
			bot: { free: 1, max: 2 },
			captions: { free: 5, max: 6 }
		});
		expect(
			parseAgentReport({ bot: { free: -1, max: 2 }, captions: { free: 0, max: 6 } })?.bot.free
		).toBe(0);
		expect(parseAgentReport({ bot: { free: 'x' } })).toBeUndefined();
		const counts = { bot: { free: 1, max: 2 }, captions: { free: 5, max: 6 } };
		expect(parseAgentReport({ ...counts, elapsedS: 3.1 })?.elapsedS).toBe(3.1);
		expect(parseAgentReport({ ...counts, elapsedS: -1 })?.elapsedS).toBeUndefined();
		expect(parseAgentReport({ ...counts, elapsedS: 'x' })?.elapsedS).toBeUndefined();
	});
});

describe('agentToken', () => {
	const livekit = { url: 'ws://lk', apiKey: 'key', apiSecret: 'secret-secret-secret-secret-0000' };
	const grants = async (who: 'captions' | 'bot', listen?: boolean) => {
		const jwt = await agentToken(livekit, 'room1', who, { listen });
		return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString()).video;
	};

	it('パブリックSpace の botたんは声を出すだけで、聞かない', async () => {
		expect(await grants('bot')).toMatchObject({ canPublish: true, canSubscribe: false });
	});

	it('botたんSpace の botたんはホストの声も聞く（字幕と共用。simplify-bot-space D1）', async () => {
		expect(await grants('bot', true)).toMatchObject({ canPublish: true, canSubscribe: true });
	});

	it('字幕用は見えない参加者で、聞くだけ', async () => {
		expect(await grants('captions')).toMatchObject({
			hidden: true,
			canSubscribe: true,
			canPublish: false
		});
	});
});

describe('recordAgentReport', () => {
	const report = { bot: { free: 1, max: 3 }, captions: { free: 5, max: 6 } };
	const fakeStore = () => {
		const values = new Map<string, string>();
		return {
			values,
			store: {
				set: async (key: string, value: string) => (values.set(key, value), true)
			} as unknown as KeyValueStore
		};
	};

	it('空きを保存し、使用数と上限を1時間ごとの集計に足す（OPS-03）', async () => {
		const { values, store } = fakeStore();
		const samples: Array<[number, number, number?]> = [];
		const botUsage = {
			sample: async (used: number, max: number, weight?: number) =>
				void samples.push([used, max, weight])
		} as unknown as BotUsageStore;
		await recordAgentReport(store, report, botUsage);
		expect(JSON.parse(values.get(CAPACITY_KEY)!)).toMatchObject({
			freeSessions: 1,
			maxSessions: 3
		});
		await recordAgentReport(store, { ...report, elapsedS: 60.2 }, botUsage);
		expect(samples).toEqual([
			[2, 3, 1],
			[2, 3, 20]
		]);
	});

	it('集計に失敗しても空きは保存し、例外を投げない', async () => {
		const { values, store } = fakeStore();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const botUsage = {
			sample: async () => {
				throw new Error('db down');
			}
		} as unknown as BotUsageStore;
		await expect(recordAgentReport(store, report, botUsage)).resolves.toBeUndefined();
		expect(values.has(CAPACITY_KEY)).toBe(true);
		warn.mockRestore();
	});
});

describe('sampleWeight', () => {
	const counts = { bot: { free: 1, max: 2 }, captions: { free: 5, max: 6 } };
	it('3秒を1つとし、1〜30に収める（OPS-03）', () => {
		expect(sampleWeight(counts)).toBe(1);
		expect(sampleWeight({ ...counts, elapsedS: 3.2 })).toBe(1);
		expect(sampleWeight({ ...counts, elapsedS: 0.5 })).toBe(1);
		expect(sampleWeight({ ...counts, elapsedS: 60 })).toBe(20);
		expect(sampleWeight({ ...counts, elapsedS: 3600 })).toBe(30);
	});
});
