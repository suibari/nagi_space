import { describe, expect, it, vi } from 'vitest';
import type { Space } from './model';
import { NAGI_WEB_ORIGIN, hasLivePublicSpace, liveStatusHeaders } from './liveStatus';

const space = (id: string, kind: Space['kind'] = 'public'): Space => ({
	id,
	kind,
	hostDid: 'did:plc:host',
	host: { did: 'did:plc:host', handle: 'host.test' },
	title: 'テスト',
	startedAt: '2026-11-29T00:00:00.000Z'
});

const repo = (list: Space[]) => ({ listLivePublic: async () => list });
const keepAll = { enforce: async (s: Space) => s };

describe('hasLivePublicSpace', () => {
	it('開催中のパブリックSpaceがあれば true', async () => {
		expect(await hasLivePublicSpace(repo([space('a')]), keepAll)).toBe(true);
	});

	it('開催中が無ければ false', async () => {
		expect(await hasLivePublicSpace(repo([]), keepAll)).toBe(false);
	});

	it('botたんSpaceは数えない', async () => {
		expect(await hasLivePublicSpace(repo([space('b', 'bot')]), keepAll)).toBe(false);
	});

	it('期限を過ぎたSpaceは終えて数えない', async () => {
		const enforce = vi.fn(async () => undefined);
		expect(await hasLivePublicSpace(repo([space('a'), space('b')]), { enforce })).toBe(false);
		expect(enforce).toHaveBeenCalledTimes(2);
	});
});

describe('liveStatusHeaders', () => {
	it('Nagi の origin にだけ CORS を許可し、短いキャッシュを付ける', () => {
		const headers = liveStatusHeaders(NAGI_WEB_ORIGIN);
		expect(headers['access-control-allow-origin']).toBe(NAGI_WEB_ORIGIN);
		expect(headers['access-control-allow-credentials']).toBeUndefined();
		expect(headers['cache-control']).toBe('public, max-age=30');
		expect(headers.vary).toBe('Origin');
	});

	it('他の origin や origin 無しには CORS を付けない', () => {
		expect(liveStatusHeaders('https://evil.test')['access-control-allow-origin']).toBeUndefined();
		expect(liveStatusHeaders(null)['access-control-allow-origin']).toBeUndefined();
	});
});
