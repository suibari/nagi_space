import { json } from '@sveltejs/kit';
import { searchEmojis } from '#lib/server/emoji.ts';
import { requireNagiUser } from '#lib/server/nagi.ts';
import { getRuntime } from '#lib/server/runtime.ts';
import type { RequestHandler } from './$types';

/**
 * 絵文字の意味検索（REACT-02）。AppView に届かなければカスタムは空にし、unicode を返さない
 * （画面が手元の名前一致で Unicode 絵文字を探す）。
 */
export const GET: RequestHandler = async ({ url, locals }) => {
	const did = requireNagiUser(locals);
	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 64);
	if (!q) return json({ custom: [] });
	const { appviewUrl } = await getRuntime();
	const result = await searchEmojis(q, appviewUrl, { preferRepo: did }).catch((cause) => {
		console.warn('[emoji] search failed', cause instanceof Error ? cause.message : cause);
		return { custom: [] };
	});
	const unicode = 'unicode' in result ? result.unicode : undefined;
	return json(
		{
			custom: result.custom,
			...(unicode
				? {
						unicode: unicode.map((item) => ({
							emoji: item.emoji,
							label: locals.locale === 'ja' ? item.labelJa : item.labelEn
						}))
					}
				: {})
		},
		{ headers: { 'cache-control': 'private, max-age=30' } }
	);
};
