import { isHttpError } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import {
	AppViewUnavailableError,
	createRegistrationChecker,
	fetchRegistration,
	requireNagiUser
} from './nagi';
import type { KeyValueStore } from './store/types';

const APPVIEW = 'https://appview.example';
const DID = 'did:plc:abcdefghijklmnopqrstuvwx';

const respond =
	(status: number, body: unknown = {}): typeof fetch =>
	async () =>
		new Response(JSON.stringify(body), { status });

describe('fetchRegistration', () => {
	it('joinedAt がある人を登録済みとする', async () => {
		const fetchImpl = respond(200, {
			profile: {
				joinedAt: '2026-01-01T00:00:00Z',
				handle: 'alice.example',
				displayName: 'アリス',
				avatar: '/api/blob/did/cid'
			}
		});
		expect(await fetchRegistration(DID, APPVIEW, fetchImpl)).toEqual({
			registration: 'registered',
			profile: {
				did: DID,
				handle: 'alice.example',
				displayName: 'アリス',
				avatar: 'https://appview.example/api/blob/did/cid'
			}
		});
	});

	it('AppView が見かけただけの人（joinedAt なし）と 404 は未登録とする', async () => {
		const unregistered = { registration: 'unregistered' };
		expect(await fetchRegistration(DID, APPVIEW, respond(200, { profile: { did: DID } }))).toEqual(
			unregistered
		);
		expect(await fetchRegistration(DID, APPVIEW, respond(404))).toEqual(unregistered);
	});

	it('通信の失敗やサーバーエラーは未登録とみなさない', async () => {
		await expect(fetchRegistration(DID, APPVIEW, respond(502))).rejects.toThrow(
			AppViewUnavailableError
		);
		const failing: typeof fetch = async () => {
			throw new TypeError('fetch failed');
		};
		await expect(fetchRegistration(DID, APPVIEW, failing)).rejects.toThrow(AppViewUnavailableError);
	});

	it('getProfile に DID を渡す', async () => {
		let requested = '';
		const fetchImpl: typeof fetch = async (input) => {
			requested = String(input);
			return new Response('{}', { status: 404 });
		};
		await fetchRegistration(DID, APPVIEW, fetchImpl);
		expect(requested).toContain('/xrpc/com.suibari.nagi.getProfile?actor=did%3Aplc%3A');
	});
});

describe('requireNagiUser', () => {
	const statusOf = (locals: App.Locals) => {
		try {
			requireNagiUser(locals);
			return 200;
		} catch (e) {
			if (isHttpError(e)) return e.status;
			throw e;
		}
	};

	it('登録済みの利用者だけを通す', () => {
		expect(statusOf({ locale: 'ja', did: DID, nagiUser: 'registered' })).toBe(200);
		expect(statusOf({ locale: 'ja', did: DID, nagiUser: 'unregistered' })).toBe(403);
		expect(statusOf({ locale: 'ja', did: DID, nagiUser: 'unknown' })).toBe(503);
		expect(statusOf({ locale: 'ja', nagiUser: 'anonymous' })).toBe(401);
	});
});

/** 期限を見ない、Map だけの保存先（この確認に要る分だけ） */
function mapStore() {
	const data = new Map<string, string>();
	const store = {
		get: async (key: string) => data.get(key),
		set: async (key: string, value: string) => (data.set(key, value), true),
		del: async (...keys: string[]) => keys.forEach((key) => data.delete(key))
	} as unknown as KeyValueStore;
	return { data, store };
}

describe('createRegistrationChecker', () => {
	const registered = respond(200, { profile: { joinedAt: '2026-01-01', handle: 'a.example' } });
	const down: typeof fetch = async () => {
		throw new TypeError('fetch failed');
	};

	it('一度登録済みと確かめられた人は、AppView に届かないとき前回の結果で通す', async () => {
		const { data, store } = mapStore();
		let fetchImpl = registered;
		const check = createRegistrationChecker(store, APPVIEW, (input, init) =>
			fetchImpl(input, init)
		);
		expect((await check(DID, null)).registration).toBe('registered');
		fetchImpl = down;
		data.delete(`nagi:registration:${DID}`); // 5分の覚えが切れた
		expect((await check(DID, null)).registration).toBe('registered');
	});

	it('確かめたことのない人は、AppView に届かなければ確認できないままにする', async () => {
		const { store } = mapStore();
		const check = createRegistrationChecker(store, APPVIEW, down);
		await expect(check(DID, null)).rejects.toThrow(AppViewUnavailableError);
	});

	it('未登録と確かめられたら、前回の登録済みの結果は使わない', async () => {
		const { data, store } = mapStore();
		let fetchImpl = registered;
		const check = createRegistrationChecker(store, APPVIEW, (input, init) =>
			fetchImpl(input, init)
		);
		await check(DID, null);
		fetchImpl = respond(404);
		data.delete(`nagi:registration:${DID}`);
		expect((await check(DID, null)).registration).toBe('unregistered');
		fetchImpl = down;
		data.delete(`nagi:registration:${DID}`);
		await expect(check(DID, null)).rejects.toThrow(AppViewUnavailableError);
	});
});
