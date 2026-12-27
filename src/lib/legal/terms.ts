import type { Locale } from '#lib/i18n/messages.ts';
import {
	CONTACT_EMAIL,
	CONTACT_SITE,
	NAGI_PRIVACY_URL,
	NAGI_TERMS_URL,
	TERMS_LAST_UPDATED
} from './meta.ts';
import { link, p, ul, type LegalDoc } from './types.ts';

/** 追加条項（LEGAL-01・LEGAL-03） */
const ja: LegalDoc = {
	title: 'Nagi Space 追加条項',
	updated: TERMS_LAST_UPDATED,
	intro: [
		'Nagi Space は Nagi の関連サービスで、',
		link('Nagi の利用規約', NAGI_TERMS_URL),
		'と',
		link('プライバシーポリシー', NAGI_PRIVACY_URL),
		'がそのまま適用されます。この追加条項は、それに加える Nagi Space 固有の決まりです。Nagi の利用規約とこの追加条項が食い違うときは、Nagi Space についてはこの追加条項が優先します。'
	],
	sections: [
		{
			id: 't1',
			title: '1. Nagi Space とは',
			blocks: [
				p(
					'Nagi Space は、Nagi のアカウントでログインして使う音声チャットです。Space には、Nagi の利用者なら誰でも入れる「パブリックSpace」と、ホストと botたんだけで話す「botたんSpace」があります。Space を開いた人をホスト、話せる人をスピーカー、聴いている人を聴衆と呼びます。'
				)
			]
		},
		{
			id: 't2',
			title: '2. 公開範囲',
			blocks: [
				ul(
					'パブリックSpace は開催中の一覧に表示され、Nagi の利用者なら誰でも入室して聴けます。特定の人だけに閉じた Space は作れません。',
					'パブリックSpace を始めると、ホストの Nagi のアカウントから Space へのリンクを投稿できます（ホストが選んだとき）。',
					'ホストとスピーカーの声は、自動の文字起こしによる字幕として、入室している全員の画面に表示されます。コメントと絵文字も全員に届きます。',
					'botたんSpace はホストと botたんだけの場で、一覧に出ず、ほかの人は入れません。'
				)
			]
		},
		{
			id: 't3',
			title: '3. 禁止事項',
			blocks: [
				p(
					'Nagi の利用規約の禁止事項は、Nagi Space の声・Space のタイトル・コメントにも適用されます。そのうえで、次のことを禁止します。'
				),
				ul(
					'他の参加者の声・字幕・コメントを、本人の同意なく録音・録画・保存すること',
					'Nagi Space での会話を、参加者の同意なく Nagi Space の外へ配信・公開すること',
					'他人になりすまして話すこと、他人の声を無断で流すこと',
					'botたんに、他の参加者を傷つける言葉を言わせようとすること'
				)
			]
		},
		{
			id: 't4',
			title: '4. 字幕と botたんについて',
			blocks: [
				ul(
					'字幕は音声認識による自動のもので、聞き違いや誤りがあります。',
					'botたんの返事は AI が自動で作るもので、内容の正確さは保証しません。botたんが調べて答えた内容も同じです。大切なことは自分で確かめてください。',
					'botたんを同時に呼べる Space の数には上限があります。いっぱいのときは呼べません。'
				)
			]
		},
		{
			id: 't5',
			title: '5. モデレーションと通報',
			blocks: [
				ul(
					'ホストは、スピーカーを聴衆に戻したり、参加者を Space から退室させたりできます。退室させられた人は、その Space が終わるまで入り直せません。',
					'参加者は Space や他の参加者を通報できます。通報は Nagi の運営にだけ届き、通報した相手には知らされません。音声と字幕は保存しないため、通報には通報した人が書いた理由と、Space・相手を特定する情報だけが含まれます。',
					'運営は、Nagi の利用規約に沿って違反に対応します。'
				)
			]
		},
		{
			id: 't6',
			title: '6. 提供の停止',
			blocks: [
				p(
					'Nagi Space は運営者が個人で運用しています。利用している外部サービスの上限や機器の都合で、入室・botたん・字幕が使えないことや、予告なく止まったり内容が変わったりすることがあります。これによって生じた損害について、運営者は Nagi の利用規約の免責事項の範囲で責任を負いません。'
				)
			]
		},
		{
			id: 't7',
			title: '7. お問い合わせ',
			blocks: [
				p(
					'この追加条項についてのお問い合わせは、',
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
	title: 'Nagi Space Supplementary Terms',
	updated: TERMS_LAST_UPDATED,
	intro: [
		'Nagi Space is a service related to Nagi, and the ',
		link('Nagi Terms of Service', NAGI_TERMS_URL),
		' and ',
		link('Privacy Policy', NAGI_PRIVACY_URL),
		' apply to it as they are. These supplementary terms add rules specific to Nagi Space. If the Nagi Terms of Service and these supplementary terms conflict, these supplementary terms prevail for Nagi Space.'
	],
	sections: [
		{
			id: 't1',
			title: '1. What Nagi Space is',
			blocks: [
				p(
					'Nagi Space is a voice chat you use by signing in with your Nagi account. There are two kinds of Spaces: public Spaces, which anyone on Nagi can join, and bot-tan Spaces, where only the host talks with bot-tan. The person who opens a Space is the host, people who can talk are speakers, and people who listen are listeners.'
				)
			]
		},
		{
			id: 't2',
			title: '2. Who can see and hear',
			blocks: [
				ul(
					'Public Spaces appear in the list of live Spaces, and anyone on Nagi can join and listen. Spaces closed to specific people cannot be created.',
					'When a public Space starts, the host can choose to post a link to it from their Nagi account.',
					"The host's and speakers' voices are shown to everyone in the Space as automatic captions. Comments and emoji also reach everyone.",
					'A bot-tan Space is only for the host and bot-tan. It is not listed and no one else can join.'
				)
			]
		},
		{
			id: 't3',
			title: '3. Prohibited conduct',
			blocks: [
				p(
					'The prohibited conduct in the Nagi Terms of Service also applies to voices, Space titles, and comments in Nagi Space. In addition, you must not:'
				),
				ul(
					"record, film, or save other participants' voices, captions, or comments without their consent",
					'stream or publish conversations from Nagi Space outside Nagi Space without the participants’ consent',
					"impersonate others or play other people's voices without permission",
					'try to make bot-tan say things that hurt other participants'
				)
			]
		},
		{
			id: 't4',
			title: '4. Captions and bot-tan',
			blocks: [
				ul(
					'Captions are produced automatically by speech recognition and may contain mistakes.',
					"bot-tan's replies are generated automatically by AI, and their accuracy is not guaranteed. This includes things bot-tan looks up. Please check anything important yourself.",
					'The number of Spaces that can have bot-tan at the same time is limited. When it is full, bot-tan cannot be invited.'
				)
			]
		},
		{
			id: 't5',
			title: '5. Moderation and reports',
			blocks: [
				ul(
					'The host can move speakers back to listeners and remove participants from the Space. Removed participants cannot rejoin until the Space ends.',
					'Participants can report a Space or other participants. Reports go only to the Nagi team, and the reported person is not told. Because voices and captions are not saved, a report contains only the reason written by the reporter and information identifying the Space and the person.',
					'The Nagi team handles violations according to the Nagi Terms of Service.'
				)
			]
		},
		{
			id: 't6',
			title: '6. Interruptions',
			blocks: [
				p(
					'Nagi Space is run by an individual. Because of limits of the external services it uses or the operator’s equipment, joining, bot-tan, or captions may be unavailable, and the service may stop or change without notice. The operator is not liable for resulting damages to the extent of the disclaimers in the Nagi Terms of Service.'
				)
			]
		},
		{
			id: 't7',
			title: '7. Contact',
			blocks: [
				p(
					'For questions about these supplementary terms, contact ',
					link(CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`),
					' (',
					link(CONTACT_SITE.replace('https://', ''), CONTACT_SITE),
					').'
				)
			]
		}
	]
};

export const terms: Record<Locale, LegalDoc> = { ja, en };
