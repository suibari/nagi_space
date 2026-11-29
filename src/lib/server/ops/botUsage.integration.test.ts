import { describe, expect, it } from 'vitest';
import { loadServiceConfig } from '../config';
import { createBotUsageStore } from '../services';

// 実際の PostgREST（ローカルは compose.dev.yml）を使う。INTEGRATION=1 のときだけ動かす。
describe.runIf(process.env.INTEGRATION === '1')('PostgrestBotUsageStore', () => {
	const store = () => createBotUsageStore(loadServiceConfig(process.env));
	const currentHour = async () => {
		const since = new Date(Date.now() - 3600_000);
		const rows = await store().list(since);
		return rows.at(-1);
	};

	it('通知と断った回数を今の時の行に足す', async () => {
		const s = store();
		const before = (await currentHour()) ?? {
			samples: 0,
			usedSum: 0,
			fullSamples: 0,
			restingSamples: 0,
			busyRejectionsBotSpace: 0,
			busyRejectionsInvite: 0
		};
		await s.sample(1, 3);
		await s.sample(3, 3);
		await s.sample(5, 0);
		// 60秒ぶりの通知は20回分として数える（reduce-agent-sync-requests design D3）
		await s.sample(0, 3, 20);
		await s.reject('bot_space');
		await s.reject('invite');
		const after = await currentHour();
		expect(after).toBeDefined();
		expect(after!.samples - before.samples).toBe(22);
		expect(after!.usedSum - before.usedSum).toBe(4);
		expect(after!.fullSamples - before.fullSamples).toBe(1);
		expect(after!.restingSamples - before.restingSamples).toBe(1);
		expect(after!.busyRejectionsBotSpace - before.busyRejectionsBotSpace).toBe(1);
		expect(after!.busyRejectionsInvite - before.busyRejectionsInvite).toBe(1);
		expect(after!.usedPeak).toBeGreaterThanOrEqual(3);
		expect(after!.maxSessions).toBeGreaterThanOrEqual(3);
	});

	it('知らない種類の断りは受け付けない', async () => {
		await expect(store().reject('other' as 'invite')).rejects.toThrow();
	});
});
