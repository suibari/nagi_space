import type { OAuthSession } from '@atproto/oauth-client-node';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderSpaceOg } from './og.ts';
import { SHARE_TEXT_MAX_GRAPHEMES, ShareError, shareToNagi, validateShareText } from './share';

vi.mock('./og.ts', () => ({ renderSpaceOg: vi.fn() }));

const input = {
	text: 'おいでよ',
	space: {
		id: 'abcdefghjkmn',
		kind: 'public' as const,
		title: 'みんなで話そう',
		hostDid: 'did:plc:alice',
		host: { did: 'did:plc:alice', handle: 'alice.example', displayName: 'アリス' },
		startedAt: '2026-11-26T12:00:00.000Z'
	},
	origin: 'https://space.example',
	locale: 'ja' as const,
	now: new Date('2026-11-26T12:00:00.000Z')
};

describe('validateShareText', () => {
	it('空と長すぎる本文を拒否する', () => {
		expect(validateShareText('  ')).toEqual({ ok: false, reason: 'empty' });
		expect(validateShareText('あ'.repeat(SHARE_TEXT_MAX_GRAPHEMES + 1))).toEqual({
			ok: false,
			reason: 'tooLong'
		});
		expect(validateShareText(' やあ ')).toEqual({ ok: true, text: 'やあ' });
	});
});

function fakeSession(responses: Record<string, Response>) {
	const calls: Array<{ path: string; headers: RequestInit['headers']; body: unknown }> = [];
	const session = {
		did: 'did:plc:alice',
		fetchHandler: async (path: string, init: RequestInit) => {
			calls.push({
				path,
				headers: init.headers,
				body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body
			});
			return responses[path] ?? new Response('{}', { status: 500 });
		}
	} as unknown as OAuthSession;
	return { session, calls };
}

const uploadPath = '/xrpc/com.atproto.repo.uploadBlob';
const createPath = '/xrpc/com.atproto.repo.createRecord';
const ensurePath = '/xrpc/com.suibari.nagi.ensureRecord';
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const blob = {
	$type: 'blob',
	ref: { $link: 'bafkreifoo' },
	mimeType: 'image/png',
	size: png.length
};
const created = { uri: 'at://did:plc:alice/com.suibari.nagi.post/1', cid: 'bafy' };

describe('shareToNagi', () => {
	beforeEach(() => {
		vi.mocked(renderSpaceOg).mockReset();
		vi.mocked(renderSpaceOg).mockImplementation(async () => new Response(png));
	});

	it('先にOGP画像をアップロードし、その参照をリンクカードに入れて投稿する', async () => {
		const { session, calls } = fakeSession({
			[uploadPath]: Response.json({ blob }),
			[createPath]: Response.json(created),
			[ensurePath]: Response.json({ ...created, indexed: true })
		});
		expect(await shareToNagi(session, input)).toEqual(created);
		expect(renderSpaceOg).toHaveBeenCalledWith(input.space);
		expect(calls.map(({ path }) => path)).toEqual([uploadPath, createPath, ensurePath]);
		expect(calls[0].headers).toEqual({
			'content-type': 'image/png',
			'content-length': String(png.length)
		});
		expect(new Uint8Array(calls[0].body as ArrayBuffer)).toEqual(png);
		expect(calls[1].body).toEqual({
			repo: 'did:plc:alice',
			collection: 'com.suibari.nagi.post',
			record: {
				$type: 'com.suibari.nagi.post',
				text: 'おいでよ',
				langs: ['ja'],
				createdAt: '2026-11-26T12:00:00.000Z',
				linkCards: [
					{
						uri: 'https://space.example/s/abcdefghjkmn',
						title: 'みんなで話そう',
						description: 'アリスの Space',
						thumb: blob
					}
				]
			}
		});
		expect(calls[2]).toMatchObject({
			body: created,
			headers: { 'atproto-proxy': 'did:web:nagi-api.suibari.com#nagi_appview' }
		});
	});

	it('画像のアップロードが失敗したら投稿せず、再試行で画像付き投稿を作れる', async () => {
		const initial = fakeSession({});
		await expect(shareToNagi(initial.session, input)).rejects.toThrow(ShareError);
		expect(initial.calls.map(({ path }) => path)).toEqual([uploadPath]);

		const retry = fakeSession({
			[uploadPath]: Response.json({ blob }),
			[createPath]: Response.json(created),
			[ensurePath]: Response.json(created)
		});
		expect(await shareToNagi(retry.session, input)).toEqual(created);
		expect(retry.calls[1].body).toMatchObject({ record: { linkCards: [{ thumb: blob }] } });
	});

	it('画像の生成に失敗したらPDSに書き込まない', async () => {
		vi.mocked(renderSpaceOg).mockRejectedValueOnce(new Error('render failed'));
		const { session, calls } = fakeSession({});
		await expect(shareToNagi(session, input)).rejects.toThrow('render failed');
		expect(calls).toHaveLength(0);
	});

	it('画像の参照が返らなければ投稿しない', async () => {
		const { session, calls } = fakeSession({ [uploadPath]: Response.json({}) });
		await expect(shareToNagi(session, input)).rejects.toThrow(ShareError);
		expect(calls.map(({ path }) => path)).toEqual([uploadPath]);
	});

	it('botたんSpaceの画像を生成・送信しない', async () => {
		const { session, calls } = fakeSession({});
		const botInput = { ...input, space: { ...input.space, kind: 'bot' as const } };
		await expect(shareToNagi(session, botInput)).rejects.toThrow(ShareError);
		expect(renderSpaceOg).not.toHaveBeenCalled();
		expect(calls).toHaveLength(0);
	});

	it('取り込みの依頼に失敗しても投稿は成功とする', async () => {
		const { session } = fakeSession({
			[uploadPath]: Response.json({ blob }),
			[createPath]: Response.json(created)
		});
		expect(await shareToNagi(session, input)).toEqual(created);
	});

	it('投稿の作成に失敗したら ShareError にする', async () => {
		const { session, calls } = fakeSession({ [uploadPath]: Response.json({ blob }) });
		await expect(shareToNagi(session, input)).rejects.toThrow(ShareError);
		expect(calls.map(({ path }) => path)).toEqual([uploadPath, createPath]);
	});
});
