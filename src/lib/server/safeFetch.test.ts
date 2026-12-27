import { describe, expect, it, vi } from 'vitest';
import { createSafeFetch } from './safeFetch';

/** 通信の失敗ではなく、送信前の確認で止まったか。 */
function blocked(error: Error): boolean {
	const message = error.cause instanceof Error ? error.cause.message : error.message;
	return /^(Blocked by url policy|Forbidden protocol|Custom https: ports)/.test(message);
}

describe('createSafeFetch', () => {
	it.each([
		'https://127.0.0.1/',
		'https://2130706433/',
		'https://10.0.0.1/',
		'https://172.16.0.1/',
		'https://192.168.1.200/',
		'https://100.64.0.1/',
		'https://169.254.169.254/',
		'https://0.0.0.0/',
		'https://[::1]/',
		'https://[::ffff:127.0.0.1]/',
		'https://[fe80::1]/',
		'https://[fd00::1]/',
		'https://pds.example.jp:8443/',
		'http://pds.example.jp/'
	])('%s へは送らない', async (url) => {
		await expect(createSafeFetch()(url)).rejects.toSatisfy(blocked);
	});

	it('公開の https へは、redirect を指定しない要求も送る', async () => {
		const inner = vi.fn<typeof fetch>(async () => new Response('ok'));
		const response = await createSafeFetch({ fetch: inner })('https://pds.example.jp/xrpc/x', {
			method: 'POST',
			body: '{}'
		});
		expect(await response.text()).toBe('ok');
		expect(inner).toHaveBeenCalledOnce();
	});

	it.each(['127.0.0.1', '192.168.1.200', '::1', 'fd00::1'])(
		'名前解決の結果が %s ならつながない',
		async (address) => {
			const family = address.includes(':') ? 6 : 4;
			const safe = createSafeFetch({
				lookup: (_host, _options, callback) => callback(null, [{ address, family }])
			});
			await expect(safe('https://pds.example.jp/')).rejects.toMatchObject({
				cause: { message: 'Hostname resolved to non-unicast address' }
			});
		}
	);

	it('リダイレクトを追うときの接続にも同じ確認をする', async () => {
		// fetch は転送先へも同じ init（dispatcher）でつなぐ。公開のホストから手元へ転送されたところを再現する
		const redirected: typeof fetch = (_input, init) => fetch('https://127.0.0.1/', init);
		await expect(
			createSafeFetch({ fetch: redirected })('https://pds.example.jp/')
		).rejects.toSatisfy(blocked);
	});
});
