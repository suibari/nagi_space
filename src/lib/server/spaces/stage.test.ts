import { describe, expect, it } from 'vitest';
import type { KeyValueStore } from '../store/types';
import { DEFAULT_LIMITS } from './limits';
import type { ControlMessage, SpaceRooms } from './livekit';
import type { Space } from './model';
import type { PresenceStore } from './presence';
import { Stage } from './stage';

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
	const data = new Map<string, string>();
	return {
		data,
		get: async (key) => data.get(key),
		getMany: async (keys) =>
			new Map(keys.flatMap((key) => (data.has(key) ? [[key, data.get(key)!] as const] : []))),
		set: async (key, value, options) => {
			if (options?.ifAbsent && data.has(key)) return false;
			data.set(key, value);
			return true;
		},
		del: async (...keys) => keys.forEach((key) => data.delete(key)),
		delIfEquals: async (key, value) => data.get(key) === value && data.delete(key),
		list: async (prefix) =>
			[...data.entries()]
				.filter(([key]) => key.startsWith(prefix))
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([key, value]) => ({ key, value })),
		incr: async (key) => {
			const next = Number(data.get(key) ?? 0) + 1;
			data.set(key, String(next));
			return next;
		},
		ttl: async (key) => (data.has(key) ? null : -1)
	};
}

function setup(kind: Space['kind'] = 'public') {
	const store = memoryStore();
	const broadcasts: ControlMessage[] = [];
	const rooms = {
		notify: async () => undefined,
		notifyAll: async (_id: string, message: ControlMessage) => void broadcasts.push(message),
		setRole: async () => undefined
	} as unknown as SpaceRooms;
	const presence = {
		counts: async () => ({ speakers: 1, listeners: 3, total: 4, botPresent: false }),
		roleOf: async () => 'listener',
		joined: async () => undefined
	} as unknown as PresenceStore;
	const stage = new Stage(store, rooms, presence, DEFAULT_LIMITS);
	const space: Space = {
		id: 'abcdefghijkm',
		kind,
		hostDid: 'did:plc:host',
		host: { did: 'did:plc:host', handle: 'host.test' },
		title: 't',
		startedAt: new Date().toISOString()
	};
	return { store, stage, space, broadcasts };
}

describe('参加希望の受け付けの切り替え（PART-11・PART-12）', () => {
	it('始めは受け付け、止めるとリクエストを断る', async () => {
		const { stage, space } = setup();
		expect(await stage.requestsOpen(space)).toBe(true);
		expect(await stage.request(space, 'did:plc:a', 'A')).toEqual({ ok: true });

		await stage.setRequestsOpen(space, false);
		expect(await stage.requestsOpen(space)).toBe(false);
		expect(await stage.request(space, 'did:plc:b', 'B')).toEqual({
			ok: false,
			error: 'requestsClosed'
		});
		expect(await stage.hasRequest(space, 'did:plc:b')).toBe(false);
	});

	it('止めると届いているリクエストを取り下げ、申し出は残し、全員に知らせる', async () => {
		const { stage, space, broadcasts } = setup();
		await stage.request(space, 'did:plc:a', 'A');
		await stage.request(space, 'did:plc:b', 'B');
		await stage.approve(space, 'did:plc:b');

		await stage.setRequestsOpen(space, false);
		expect(await stage.listRequests(space)).toEqual([]);
		expect(await stage.offerOf(space, 'did:plc:b')).toBe('approved');
		expect(broadcasts).toEqual([{ type: 'stage.changed' }]);
		// 承認済みの人は受け入れられる
		expect(await stage.accept(space, 'did:plc:b')).toEqual({ ok: true });
	});

	it('止めている間も招待はできる', async () => {
		const { stage, space } = setup();
		await stage.setRequestsOpen(space, false);
		expect(await stage.invite(space, 'did:plc:c')).toEqual({ ok: true });
		expect(await stage.accept(space, 'did:plc:c')).toEqual({ ok: true });
	});

	it('受け付けるに戻すと、またリクエストできる', async () => {
		const { stage, space } = setup();
		await stage.setRequestsOpen(space, false);
		await stage.setRequestsOpen(space, true);
		expect(await stage.request(space, 'did:plc:a', 'A')).toEqual({ ok: true });
	});

	it('botたんSpaceでは切り替えられない', async () => {
		const { stage, space } = setup('bot');
		expect(await stage.setRequestsOpen(space, false)).toEqual({ ok: false, error: 'notPublic' });
		expect(await stage.requestsOpen(space)).toBe(true);
	});

	it('Space の終了で受け付けの状態も消す（LIFE-07）', async () => {
		const { stage, space, store } = setup();
		await stage.setRequestsOpen(space, false);
		await stage.clear(space.id);
		expect([...store.data.keys()]).toEqual([]);
	});
});
