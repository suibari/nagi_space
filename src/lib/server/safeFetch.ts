import { safeFetchWrap } from '@atproto-labs/fetch-node';

/**
 * 利用者の PDS など、利用者の側で送信先を決められる通信に使う fetch。https の 443 番だけを通し、
 * IP の直書きも名前解決の結果も、公開の IP でなければつながない。リダイレクト先にも同じ確認をする。
 */
export function createSafeFetch(
	options: Pick<NonNullable<Parameters<typeof safeFetchWrap>[0]>, 'fetch' | 'lookup'> = {}
): typeof fetch {
	return safeFetchWrap({
		...options,
		// OAuth クライアントの DPoP 付きの要求は redirect を指定しないので、指定を必須にしない
		allowImplicitRedirect: true,
		// ログイン後の PDS への書き込み（画像のアップロードなど）とミュートの一覧にも使うので、既定より広げる
		timeout: 30_000,
		responseMaxSize: 2 * 1024 * 1024
	});
}
