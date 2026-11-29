import { describe, expect, it, vi } from 'vitest';
import type { BotRejection, BotUsageStore } from '../ops/botUsage';
import type { KeyValueStore } from '../store/types';
import { botStatusForRequest } from './capacity';

const storeWith = (capacity: object | undefined) =>
	({
		get: async () => (capacity ? JSON.stringify(capacity) : undefined)
	}) as unknown as KeyValueStore;

const usage = (fail = false) => {
	const rejected: BotRejection[] = [];
	const store = {
		reject: async (kind: BotRejection) => {
			if (fail) throw new Error('db down');
			rejected.push(kind);
		}
	} as unknown as BotUsageStore;
	return { rejected, store };
};

describe('botStatusForRequest（OPS-03）', () => {
	it('いっぱいで断るときは、操作の種類ごとに数える', async () => {
		const u = usage();
		const full = storeWith({ freeSessions: 0, maxSessions: 3 });
		expect(await botStatusForRequest(full, u.store, 'bot_space')).toBe('busy');
		expect(await botStatusForRequest(full, u.store, 'invite')).toBe('busy');
		expect(u.rejected).toEqual(['bot_space', 'invite']);
	});

	it('呼べるときとお休み中のときは数えない', async () => {
		const u = usage();
		expect(
			await botStatusForRequest(storeWith({ freeSessions: 1, maxSessions: 3 }), u.store, 'invite')
		).toBe('available');
		expect(await botStatusForRequest(storeWith(undefined), u.store, 'invite')).toBe('resting');
		expect(
			await botStatusForRequest(storeWith({ freeSessions: 0, maxSessions: 0 }), u.store, 'invite')
		).toBe('resting');
		expect(u.rejected).toEqual([]);
	});

	it('数えるのに失敗しても、いっぱいの判定はそのまま返す', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const u = usage(true);
		const full = storeWith({ freeSessions: 0, maxSessions: 3 });
		expect(await botStatusForRequest(full, u.store, 'bot_space')).toBe('busy');
		warn.mockRestore();
	});
});
