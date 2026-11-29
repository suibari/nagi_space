import { describe, expect, it, vi } from 'vitest';

const space = {
	id: 'abcdefghijkm',
	kind: 'public',
	hostDid: 'did:plc:host',
	host: { did: 'did:plc:host', handle: 'host.test' },
	title: 't',
	startedAt: ''
};
const runtime = vi.hoisted(() => ({
	lifecycle: { getLive: async () => undefined as unknown },
	stage: {
		setRequestsOpen: vi.fn(async () => ({ ok: true })),
		roleOf: async (_space: unknown, did: string) => (did === 'did:plc:host' ? 'host' : 'speaker'),
		hasRequest: async () => false,
		offerOf: async () => undefined,
		requestsOpen: async () => false,
		listRequests: async () => []
	}
}));
runtime.lifecycle.getLive = async () => space;
vi.mock('#lib/server/runtime.ts', () => ({ getRuntime: async () => runtime }));

const { GET, POST } = await import('./+server');

const event = (did: string, body?: unknown) =>
	({
		params: { id: space.id },
		locals: { did, nagiUser: 'registered' },
		request: new Request('http://x', { method: 'POST', body: JSON.stringify(body ?? {}) })
	}) as unknown as Parameters<typeof POST>[0];

describe('参加希望の受け付けの切り替え（PART-11）', () => {
	it('ホストは切り替えられる', async () => {
		const response = await POST(event('did:plc:host', { action: 'closeRequests' }));
		expect(response.status).toBe(204);
		expect(runtime.stage.setRequestsOpen).toHaveBeenCalledWith(space, false);
	});

	it('スピーカーが呼ぶと 403 で、状態は変えない', async () => {
		runtime.stage.setRequestsOpen.mockClear();
		await expect(POST(event('did:plc:sp', { action: 'openRequests' }))).rejects.toMatchObject({
			status: 403
		});
		expect(runtime.stage.setRequestsOpen).not.toHaveBeenCalled();
	});

	it('状態に受け付けているかを含める', async () => {
		const response = await GET(event('did:plc:sp') as unknown as Parameters<typeof GET>[0]);
		expect(await response.json()).toMatchObject({ requestsOpen: false });
	});
});
