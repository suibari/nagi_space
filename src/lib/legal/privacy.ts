import type { Locale } from '#lib/i18n/messages.ts';
import { CONTACT_EMAIL, CONTACT_SITE, NAGI_PRIVACY_URL, PRIVACY_LAST_UPDATED } from './meta.ts';
import { link, p, ul, type LegalDoc } from './types.ts';

/**
 * 追加プライバシーポリシー（LEGAL-02・LEGAL-03）。保存・送信の中身は design.md D3・D5 の一覧から書く。
 * 保存先やキーの期限を変えたら、ここも見直す。
 */
const ja: LegalDoc = {
	title: 'Nagi Space 追加プライバシーポリシー',
	updated: PRIVACY_LAST_UPDATED,
	intro: [
		'Nagi Space には、',
		link('Nagi のプライバシーポリシー', NAGI_PRIVACY_URL),
		'がそのまま適用されます。このページは、それに加える Nagi Space 固有の情報の扱いです。両者が食い違うときは、Nagi Space についてはこのページが優先します。'
	],
	sections: [
		{
			id: 'p1',
			title: '1. 保存しない情報',
			blocks: [
				p(
					'次の情報は保存しません。表示や処理が終わったら破棄し、サーバーのログにも発話とコメントの内容は残しません（処理時間などの数値だけを残します）。'
				),
				ul(
					'声（録音・録画を含む）',
					'字幕',
					'コメントと絵文字のリアクションの中身',
					'botたんとの会話。botたんの記憶にも残しません'
				)
			]
		},
		{
			id: 'p2',
			title: '2. 保存する情報と期間',
			blocks: [
				p('運営者の管理するサーバー（日本）に、次の情報を保存します。'),
				{
					kind: 'table',
					head: ['情報', '期間'],
					rows: [
						[
							'Space の開催情報（ID・種類・ホスト・タイトル・開始と終了の時刻・シェアした投稿）',
							'終了後30日'
						],
						[
							'ログインのセッション（アカウントの識別子と、暗号化した Nagi のログインの情報）',
							'ログアウトするまで、または最後に使ってから30日'
						],
						[
							'シェアに失敗したときの投稿の本文（ホストが書いたもの）',
							'1時間、または Space の終了まで'
						],
						[
							'開催中の参加者と役割、発話のリクエスト（表示名を含む）、退室させた人の記録',
							'Space の終了まで'
						],
						[
							'Nagi から読んだ登録状態・プロフィール（ハンドル・表示名・アイコン）・ミュートの一覧・お気に入りの絵文字の控え',
							'5〜10分'
						],
						['連投を数える記録', '数十秒'],
						[
							'botたんの利用状況の数値（1時間ごとの使用数・上限に達していた時間・混んでいて断った回数。アカウントや Space を特定する情報は含みません）',
							'90日'
						]
					]
				},
				p(
					'Space が終わったあとに残るのは、開催情報と、だれのものか分からない botたんの利用状況の数値だけです。'
				)
			]
		},
		{
			id: 'p3',
			title: '3. 端末に保存する情報',
			blocks: [
				ul(
					'ログインのセッションの Cookie（ログインから30日）',
					'表示言語の Cookie（1年。言語を選んだとき）',
					'テーマと最近使った絵文字（ブラウザのストレージ）'
				),
				p('アクセス解析や広告のためのタグ・Cookie は使いません。')
			]
		},
		{
			id: 'p4',
			title: '4. 外部への送信',
			blocks: [
				p('Nagi Space を動かすために、次の送信先へ情報を送ります。'),
				{
					kind: 'table',
					head: ['送信先', '目的', '送る情報'],
					rows: [
						[
							'LiveKit（LiveKit Incorporated、米国）',
							'声の中継',
							'声、参加者の表示名・ID・役割、コメントと絵文字。最寄りの拠点を通るため、日本の外の拠点を通ることがあります'
						],
						[
							'Cloudflare（Cloudflare, Inc.、米国）',
							'Nagi Space の配信（運営者のサーバーとの通信の中継）、botたんの3Dモデルの配信',
							'IP アドレス、開いたページなどのアクセスの記録、Nagi Space のサーバーとやり取りする内容（コメントやシェアの本文など。声は含みません）'
						],
						[
							'運営者の管理するサーバー（日本）',
							'Nagi Space の配信とサーバーの処理、情報の保存、字幕の文字起こし、botたん',
							'IP アドレスや開いたページなどのアクセスの情報、上の「保存する情報」、コメントと絵文字、ホスト・スピーカー・botたんの声'
						],
						[
							'Nagi と、あなたの AT Protocol のサーバー（PDS）',
							'ログイン、Nagi の登録の確認、シェアの投稿、通報、botたんSpace でのホストの投稿の読み取り',
							'アカウントの識別子（DID）、シェアの本文、通報の理由'
						],
						[
							'Wikipedia、Web 検索サービス（Tavily・Exa）',
							'botたんの調べもの',
							'botたんが発話から抜き出した検索の言葉だけ'
						]
					]
				}
			]
		},
		{
			id: 'p5',
			title: '5. botたんと AI',
			blocks: [
				ul(
					'botたんの音声認識・言語モデル・音声合成と字幕の音声認識は、運営者の管理するマシンで動きます。声や発話を外部の AI サービスには送りません。',
					'botたんSpace では、botたんが会話を始めるときに、ホストの直近7日間の Nagi の投稿を新しい順に最大20件読み、会話の間だけ使います。こっそり投稿・CW 付きの投稿・ラベル付きの投稿は使いません。パブリックSpace では誰の投稿も使いません。',
					'botたんが調べものをするときに外へ送るのは検索の言葉だけで、発話の全文・話した人の名前・Space のタイトルは送りません。調べた内容は残しません。'
				)
			]
		},
		{
			id: 'p6',
			title: '6. 変更とお問い合わせ',
			blocks: [
				p(
					'このページを変えたときは、最終更新日を改めます。お問い合わせは、',
					link(CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`),
					'（',
					link(CONTACT_SITE.replace('https://', ''), CONTACT_SITE),
					'）までお寄せください。'
				)
			]
		}
	]
};

const en: LegalDoc = {
	title: 'Nagi Space Supplementary Privacy Policy',
	updated: PRIVACY_LAST_UPDATED,
	intro: [
		'The ',
		link('Nagi Privacy Policy', NAGI_PRIVACY_URL),
		' applies to Nagi Space as it is. This page describes how Nagi Space additionally handles information. If the two conflict, this page prevails for Nagi Space.'
	],
	sections: [
		{
			id: 'p1',
			title: '1. What we do not save',
			blocks: [
				p(
					'We do not save the following. It is discarded once it has been shown or processed, and server logs do not contain what was said or commented (only numbers such as processing time).'
				),
				ul(
					'Voices (including recordings)',
					'Captions',
					'The content of comments and emoji reactions',
					'Conversations with bot-tan. They are not kept in bot-tan’s memory either'
				)
			]
		},
		{
			id: 'p2',
			title: '2. What we save and for how long',
			blocks: [
				p('We save the following on servers managed by the operator (in Japan).'),
				{
					kind: 'table',
					head: ['Information', 'Period'],
					rows: [
						[
							'Space details (ID, kind, host, title, start and end times, shared post)',
							'30 days after the Space ends'
						],
						[
							'Sign-in session (your account identifier and encrypted Nagi sign-in information)',
							'Until you sign out, or 30 days after last use'
						],
						[
							'Text of a share post that failed (written by the host)',
							'1 hour, or until the Space ends'
						],
						[
							'Participants and roles during a Space, speaking requests (including display names), and records of removed participants',
							'Until the Space ends'
						],
						[
							'Copies of Nagi registration status, profile (handle, display name, avatar), mute list, and favorite emoji read from Nagi',
							'5–10 minutes'
						],
						['Counters for rate limits', 'Tens of seconds'],
						[
							'bot-tan usage numbers (hourly sessions in use, time at capacity, and requests refused because bot-tan was full; no account or Space identifiers)',
							'90 days'
						]
					]
				},
				p('After a Space ends, only the Space details and anonymous bot-tan usage numbers remain.')
			]
		},
		{
			id: 'p3',
			title: '3. What is stored on your device',
			blocks: [
				ul(
					'A sign-in session cookie (30 days from sign-in)',
					'A display language cookie (1 year, when you choose a language)',
					'Your theme and recently used emoji (browser storage)'
				),
				p('We do not use analytics or advertising tags or cookies.')
			]
		},
		{
			id: 'p4',
			title: '4. Information sent to others',
			blocks: [
				p('To run Nagi Space, we send information to the following.'),
				{
					kind: 'table',
					head: ['Recipient', 'Purpose', 'Information'],
					rows: [
						[
							'LiveKit (LiveKit Incorporated, United States)',
							'Relaying voices',
							'Voices, participants’ display names, IDs and roles, comments and emoji. Traffic goes through the nearest server, which may be outside Japan'
						],
						[
							'Cloudflare (Cloudflare, Inc., United States)',
							'Serving Nagi Space (relaying traffic to and from the operator’s servers) and serving bot-tan’s 3D model',
							'IP address, access records such as pages opened, and what you exchange with the Nagi Space server (such as comments and share text, but not voices)'
						],
						[
							'Servers managed by the operator (Japan)',
							'Serving Nagi Space and running its server, saving information, captioning, and bot-tan',
							'Access information such as your IP address and pages opened, the information saved above, comments and emoji, and the voices of the host, speakers, and bot-tan'
						],
						[
							'Nagi and your AT Protocol server (PDS)',
							'Sign-in, checking Nagi registration, share posts, reports, and reading the host’s posts in bot-tan Spaces',
							'Your account identifier (DID), share text, and report reasons'
						],
						[
							'Wikipedia and web search services (Tavily, Exa)',
							'bot-tan looking things up',
							'Only the search words bot-tan extracts from what was said'
						]
					]
				}
			]
		},
		{
			id: 'p5',
			title: '5. bot-tan and AI',
			blocks: [
				ul(
					'Speech recognition, the language model, and speech synthesis for bot-tan, and speech recognition for captions, run on machines managed by the operator. Voices and speech are not sent to external AI services.',
					'In a bot-tan Space, when bot-tan starts talking, it reads up to 20 of the host’s most recent Nagi posts from the last 7 days and uses them only during the conversation. Limited posts, posts with content warnings, and labeled posts are not used. In public Spaces, no one’s posts are used.',
					'When bot-tan looks something up, only the search words are sent out—not the full speech, speakers’ names, or the Space title. What it looks up is not kept.'
				)
			]
		},
		{
			id: 'p6',
			title: '6. Changes and contact',
			blocks: [
				p(
					'When we change this page, we update the last updated date. For questions, contact ',
					link(CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`),
					' (',
					link(CONTACT_SITE.replace('https://', ''), CONTACT_SITE),
					').'
				)
			]
		}
	]
};

export const privacy: Record<Locale, LegalDoc> = { ja, en };
