import { describe, expect, it, vi } from 'vitest';

const runtime = vi.hoisted(() => ({
	operators: new Set(['did:plc:ops']),
	store: {
		get: async () => JSON.stringify({ freeSessions: 1, maxSessions: 3, updatedAt: '' })
	},
	botUsage: { list: async () => [] },
	spaces: { listRecorded: async () => [] },
	limits: { maxDurationSeconds: 14400 }
}));
vi.mock('#lib/server/runtime.ts', () => ({ getRuntime: async () => runtime }));

const { load } = await import('./+page.server');

type LoadEvent = Parameters<typeof load>[0];
const call = async (did: string | undefined, range = '') => {
	const headers: Record<string, string> = {};
	const event = {
		locals: { did },
		url: new URL(`http://x/ops${range}`),
		setHeaders: (h: Record<string, string>) => Object.assign(headers, h),
		depends: () => {}
	} as unknown as LoadEvent;
	const data = (await load(event)) as Exclude<Awaited<ReturnType<typeof load>>, void>;
	return { data, headers };
};

describe('/ops（OPS-01・OPS-02）', () => {
	it('運営者には利用状況を返し、キャッシュと検索を止める', async () => {
		const { data, headers } = await call('did:plc:ops');
		expect(data.current).toEqual({ status: 'available', used: 2, max: 3 });
		expect(data.botUsage.range).toBe('7d');
		expect(data.spaces.hours).toHaveLength(720);
		expect(headers).toEqual({ 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
	});

	it('期間を切り替えられる', async () => {
		const { data } = await call('did:plc:ops', '?range=90d');
		expect(data.botUsage.hours).toHaveLength(2160);
	});

	it.each([['did:plc:other'], [undefined]])('運営者でない人（%s）には 404', async (did) => {
		await expect(call(did)).rejects.toMatchObject({ status: 404 });
	});

	it('お休み中は使用数を出さない', async () => {
		const get = runtime.store.get;
		runtime.store.get = async () => undefined as unknown as string;
		const { data } = await call('did:plc:ops');
		expect(data.current).toEqual({ status: 'resting', used: undefined, max: undefined });
		runtime.store.get = get;
	});
});
