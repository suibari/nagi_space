import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import symbolSvg from './og-symbol.svg?raw';
import type { Space } from './spaces/model.ts';

const graphemes = new Intl.Segmenter();

/**
 * OGP の画像（LOOK-04）。Nagi（nagi_client の api/_ogp.ts）と同じく、画像に載る文字だけを
 * Noto Sans JP からサブセットで取る。取れなければ既定のフォントで描く。
 */
async function loadFont(family: 'Noto Sans JP' | 'Noto Emoji', weight: 400 | 700, text: string) {
	const query = new URLSearchParams({ family: `${family}:wght@${weight}`, text });
	const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, {
		// TTF を返させるための古い Safari の UA。satori は WOFF2 を読めない
		headers: {
			'User-Agent':
				'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1'
		},
		signal: AbortSignal.timeout(5000)
	}).then((response) => response.text());
	const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
	if (!url) throw new Error('font css has no TTF source');
	const font = await fetch(url, { signal: AbortSignal.timeout(5000) });
	if (!font.ok) throw new Error(`font returned ${font.status}`);
	return { name: family, data: await font.arrayBuffer(), weight, style: 'normal' as const };
}

async function loadFonts(text: string) {
	// ZWJ を含む絵文字の字形も取得できるよう、文字のまとまりごとに渡す。
	const emojiText = [...graphemes.segment(text)]
		.map(({ segment }) => segment)
		.filter((segment) => /\p{Emoji_Presentation}|\uFE0F|\u20E3/u.test(segment))
		.join('');
	const emojiFont = emojiText
		? loadFont('Noto Emoji', 400, emojiText).catch(() => undefined)
		: undefined;
	try {
		const fonts = await Promise.all([
			loadFont('Noto Sans JP', 400, text),
			loadFont('Noto Sans JP', 700, text)
		]);
		const emoji = await emojiFont;
		return emoji ? [...fonts, emoji] : fonts;
	} catch (cause) {
		console.warn('[og] could not load fonts', cause instanceof Error ? cause.message : cause);
		return undefined;
	}
}

/** Google Fonts に届かないとき用。Noto Sans JP が取れなければ欧文だけでも描く。 */
let fallback: { name: string; data: ArrayBuffer; weight: 400; style: 'normal' } | undefined;
async function fallbackFont() {
	if (!fallback) {
		const response = await fetch(
			'https://fonts.gstatic.com/s/notosans/v36/o-0IIpQlx3QUlC5A4PNb4j5Ba_2c7A.ttf',
			{ signal: AbortSignal.timeout(5000) }
		).catch(() => undefined);
		if (!response?.ok) throw new Error('no font available for OGP');
		fallback = {
			name: 'Noto Sans',
			data: await response.arrayBuffer(),
			weight: 400,
			style: 'normal'
		};
	}
	return fallback;
}

const symbolDataUrl = `data:image/svg+xml;base64,${Buffer.from(symbolSvg).toString('base64')}`;
const brand = 'Nagi Space';
const tagline = 'Nagi のみんなと、声でおしゃべり';

type Node = { type: string; props: Record<string, unknown> };
const el = (
	type: string,
	style: Record<string, unknown>,
	children?: unknown,
	extra = {}
): Node => ({
	type,
	props: { style, children, ...extra }
});

export type OgSpace = { title: string; hostName: string; live: boolean; locale: 'ja' | 'en' };

export function renderSpaceOg(space?: Space): Promise<Response> {
	if (space?.kind !== 'public') return renderOg();
	return renderOg({
		title: space.title,
		hostName: space.host.displayName ?? space.host.handle,
		live: !space.endedAt,
		locale: 'ja'
	});
}

const statusLabels = {
	ja: { live: '開催中', ended: '終了' },
	en: { live: 'LIVE', ended: 'Ended' }
};

/** 共通の画像、またはパブリックSpace のタイトルとホストを入れた画像。 */
export async function renderOg(space?: OgSpace): Promise<Response> {
	const status = space ? statusLabels[space.locale][space.live ? 'live' : 'ended'] : '';
	const host = space
		? space.locale === 'ja'
			? `${space.hostName} の Space`
			: `${space.hostName}'s Space`
		: '';
	const text = [brand, space?.title ?? tagline, host, status, '…'].join('');
	const fonts = await loadFonts(text);
	const root = el(
		'div',
		{
			width: '100%',
			height: '100%',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 44,
			background: 'linear-gradient(105deg, #c3edf7 0%, #e7f5f1 62%, #fff3dc 100%)',
			color: '#173c48',
			fontFamily: fonts ? 'Noto Sans JP' : undefined
		},
		[
			el('img', { flexShrink: 0 }, undefined, {
				src: symbolDataUrl,
				width: 380,
				height: 349
			}),
			el(
				'div',
				{ display: 'flex', flexDirection: 'column', gap: 16, width: 600, flexShrink: 0 },
				space
					? [
							el('div', { fontSize: 32, fontWeight: 700, color: '#167887' }, brand),
							el(
								'div',
								{
									display: 'block',
									width: '100%',
									fontSize: 52,
									fontWeight: 700,
									lineHeight: 1.24,
									wordBreak: 'break-all',
									textWrap: 'pretty',
									lineClamp: 3,
									overflow: 'hidden'
								},
								space.title
							),
							el('div', { display: 'flex', alignItems: 'center', gap: 18, marginTop: 8 }, [
								el(
									'div',
									{
										display: 'block',
										fontSize: 30,
										whiteSpace: 'nowrap',
										maxWidth: 455,
										overflow: 'hidden',
										textOverflow: 'ellipsis'
									},
									host
								),
								el(
									'div',
									{
										display: 'flex',
										flexShrink: 0,
										alignItems: 'center',
										gap: 9,
										borderRadius: 100,
										padding: '5px 16px',
										fontSize: 24,
										fontWeight: 700,
										background: space.live ? '#d0efea' : '#e6ebea',
										color: space.live ? '#16655c' : '#476069'
									},
									[
										el('div', {
											width: 8,
											height: 8,
											borderRadius: 4,
											background: space.live ? '#19907e' : '#71858a'
										}),
										status
									]
								)
							])
						]
					: [
							el(
								'div',
								{ fontSize: 104, fontWeight: 700, lineHeight: 1.12, color: '#168b9d' },
								brand
							),
							el('div', { fontSize: 37, fontWeight: 700, lineHeight: 1.45 }, tagline)
						]
			)
		]
	);
	const svg = await satori(root as never, {
		width: 1200,
		height: 630,
		fonts: fonts ?? [await fallbackFont()]
	});
	const png = new Resvg(svg).render().asPng();
	return new Response(new Uint8Array(png), {
		headers: {
			'content-type': 'image/png',
			'cache-control': `public, max-age=${space?.live ? 300 : 3600}`
		}
	});
}
