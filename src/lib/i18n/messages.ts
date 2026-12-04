export type Locale = 'ja' | 'en';

const ja = {
	common: {
		busy: '処理中'
	},
	settings: {
		open: '表示の設定',
		theme: 'テーマ',
		system: '端末の設定に合わせる',
		light: 'ライト',
		dark: 'ダーク',
		language: '表示言語',
		close: '閉じる'
	},
	login: {
		title: 'ログイン',
		lead: 'Nagi のアカウント（AT Protocol のハンドル）でログインします。',
		handleLabel: 'ハンドル',
		handlePlaceholder: 'example.bsky.social',
		submit: 'ログイン',
		noAccount: 'Nagi のアカウントをお持ちでないかたは',
		openNagi: 'Nagi へ',
		errors: {
			handle: 'ハンドルを入力してください。',
			authorize: 'このハンドルではログインを始められませんでした。綴りを確かめてください。',
			callback: 'ログインを完了できませんでした。もう一度お試しください。'
		}
	},
	logout: 'ログアウト',
	newSpace: {
		title: 'Space を始める',
		titleLabel: 'タイトル',
		kindLabel: '種類',
		kindPublic: 'パブリックSpace',
		kindPublicHint: '一覧に出て、Nagi の人なら誰でも聴きに来られます。',
		kindBot: 'botたんSpace',
		kindBotHint: 'あなたと botたんだけで話します。ほかの人には見えません。',
		submit: '開始する',
		cancel: 'キャンセル',
		share: 'Nagi にシェアする',
		shareHint: 'あなたの Nagi に、この Space のリンクカード付きで投稿します。',
		shareTextLabel: '投稿する文章',
		shareDefault: (title: string) => `「${title}」の Space を始めました！`,
		errors: {
			empty: 'タイトルを入力してください。',
			tooLong: 'タイトルが長すぎます。',
			kind: '種類を選んでください。',
			botBusy: 'botたんは今いっぱいです。少し待ってからお試しください。',
			botResting: 'botたんは今お休み中です。しばらくしてからお試しください。',
			roomFailed: 'Space を開始できませんでした。もう一度お試しください。',
			notAllowed: 'Space を始められるのは、いまは一部の人だけです。',
			shareEmpty: '投稿する文章を入力してください。',
			shareTooLong: '投稿する文章が長すぎます。'
		},
		notAllowed: 'Space を始められるのは、いまは一部の人だけです。もうしばらくお待ちください。',
		active: '開催中の Space があります。',
		backToActive: '開催中の Space に戻る'
	},
	space: {
		botSpaceTitle: 'botたんとおしゃべり',
		backHome: 'トップへ戻る',
		noListeners: 'まだ聴いている人はいません。',
		loginLead: 'Nagi のアカウントでログインすると、この Space を聴いたり話したりできます。',
		botLoading: 'botたんを読み込んでいます',
		micMuted: 'マイクはオフ',
		speakers: 'スピーカー',
		listeners: '聴いている人',
		actions: 'Space の操作',
		micFailed: 'マイクを切り替えられませんでした。もう一度お試しください。',
		short: {
			unmute: 'マイク',
			mute: 'ミュート',
			emoji: 'リアクション',
			request: 'リクエスト',
			cancel: '取り消す',
			toListener: '聴衆に戻る',
			report: '通報',
			leave: '退室',
			end: '終了'
		},
		host: 'ホスト',
		speaker: 'スピーカー',
		listener: '聴衆',
		connecting: '接続しています…',
		reconnecting: '再接続しています…',
		connected: '接続しました',
		disconnected: '接続が切れました',
		micOn: 'マイクをオンにする',
		micOff: 'ミュートする',
		participants: '参加者',
		notFound: 'この Space は見つかりませんでした。',
		ended: 'この Space は終了しました。',
		loginToJoin: 'ログインして参加する',
		unregistered: 'Nagi に登録すると、この Space に入れます。',
		startAudio: 'タップして音声を聞く',
		sounds: '効果音',
		end: 'Space を終了する',
		shareFailed: 'Nagi へのシェアに失敗しました。Space は続いています。',
		stage: {
			request: '発話をリクエスト',
			cancel: 'リクエストを取り消す',
			requested: 'ホストの承認を待っています。',
			invited: 'スピーカーに招待されました。',
			acceptInvite: '受け入れる',
			declineInvite: '断る',
			transcriptionNotice: 'スピーカーの発話は、字幕として入室者全員に表示されます。',
			allowMic: 'マイクを許可してスピーカーになる',
			micDenied: 'スピーカーになるには、マイクの許可が必要です。',
			leave: '聴衆に戻る',
			requests: '発話のリクエスト',
			noRequests: 'いまリクエストはありません。',
			manage: '参加者の管理',
			approve: '承認する',
			invite: '招待する',
			revoke: '聴衆に戻す',
			speakersFull: 'スピーカーが上限に達しています。',
			mute: 'ミュートする',
			kick: '退室させる',
			kickConfirm: 'この Space から退室させ、再入室も禁止します。',
			kickCancel: 'やめる',
			acceptRequests: '参加希望を受け付ける',
			requestsClosedHost: '参加希望を止めています。聴衆を招待することはできます。',
			requestsClosed: '今は参加希望を受け付けていません。',
			failed: '操作できませんでした。もう一度お試しください。'
		},
		shareRetry: 'もう一度シェアする',
		shareDone: 'Nagi にシェアしました。',
		leave: '退室する',
		hostAway: 'ホストの再接続を待っています',
		full: 'この Space は満員です。',
		removed: 'ホストによって退室させられました。この Space には入り直せません。',
		bot: 'botたん',
		botControls: {
			title: 'botたん',
			hint: 'ホストはいつでも会話に呼べます。',
			failed: 'botたんを呼べませんでした。もう一度お試しください。',
			invite: 'botたんを呼ぶ',
			remove: 'botたんに抜けてもらう',
			reinvite: 'もう一度呼ぶ',
			busy: 'botたんは今いっぱいです。空いたら呼べます。',
			resting: 'botたんは今お休み中です。戻ってきたら呼べます。',
			joining: 'botたんを呼んでいます…',
			left: 'botたんとの接続が切れたため、botたんは退出しました。もう一度呼べます。'
		},
		captions: {
			title: '字幕とコメント',
			notice:
				'ホストとスピーカーの発話は字幕として、コメントとあわせて入室者全員に表示されます。保存はしません。',
			ownHidden: '自分の発話の字幕は、自分の画面には出ません（ほかの人には表示されます）。',
			paused: '字幕は一時停止中です。',
			empty: 'まだ字幕やコメントはありません。',
			separator: '：'
		},
		comment: {
			label: 'コメント',
			placeholder: 'ひとことコメント',
			send: '送る',
			remaining: (n: number) => `あと${n}字`,
			tooLong: (n: number) => `${n}字までです`,
			rateLimited: '少し待ってから送ってください。',
			failed: 'コメントを送れませんでした。もう一度お試しください。',
			mark: 'コメント'
		},
		emoji: {
			sheet: 'リアクション',
			open: 'リアクション',
			search: '絵文字をさがす',
			favorites: 'お気に入り',
			recent: '最近使った絵文字',
			quick: 'よく使う絵文字',
			custom: 'カスタム絵文字',
			unicode: '絵文字',
			none: '見つかりませんでした',
			close: '閉じる',
			rateLimited: '少し待ってから送ってください。',
			failed: '送れませんでした。もう一度お試しください。'
		},
		report: {
			space: 'この Space を通報',
			member: '通報',
			about: (name: string) => `${name} さんを通報します`,
			title: '運営に通報する',
			lead: '通報は運営にだけ届き、相手には知らされません。音声や字幕は送られません。',
			reason: '理由',
			reasons: {
				spam: 'スパム・宣伝',
				harassment: '攻撃的・いやがらせ',
				sensitive: '不適切・センシティブ',
				botResponse: 'botたんの返答へのフィードバック',
				other: 'その他'
			},
			comment: 'くわしい内容（任意）',
			submit: '送信する',
			cancel: 'やめる',
			sent: '通報を送りました。',
			close: '閉じる',
			failed: '通報を送れませんでした。もう一度お試しください。',
			rateLimited: '短い時間に送りすぎました。しばらくしてからお試しください。'
		},
		banned: 'この Space には入れません。',
		endedTimeLimit: '開催時間の上限に達したため、この Space は終了しました。',
		speaking: '話しています'
	},
	help: {
		open: 'ヘルプ',
		title: 'Nagi Space の使い方',
		close: '閉じる',
		items: [
			{
				icon: 'headphones',
				title: '聴く',
				body: '一覧から Space を選ぶと、入室してすぐ聴けます。音が出ないときは「タップして音声を聞く」を押してください。誰かの入室・コメント・絵文字は短い効果音で知らせます。効果音はタイトルの下のスピーカーのボタンでオフにできます。'
			},
			{
				icon: 'hand',
				title: '話す',
				body: '下の「リクエスト」でホストに発話をリクエストし、承認されるとスピーカーになれます。ホストが参加希望を止めている間は、ホストからの招待でだけスピーカーになれます。マイクはいつでもミュートできます。'
			},
			{
				icon: 'smile',
				title: 'リアクション',
				body: '「リアクション」から絵文字と、30字までのコメントを送れます。入室している全員に届きます。続けて送りすぎると少し待つ必要があります。'
			},
			{
				icon: 'sparkle',
				title: 'botたん',
				body: 'ホストはいつでも全肯定botたんを呼べます。botたんは話した声に返事をします。コメントは読みません。'
			},
			{
				icon: 'captions',
				title: '字幕とコメント',
				body: 'ホストとスピーカーの声は字幕になり、コメントとあわせて全員の画面に表示されます。'
			},
			{
				icon: 'flag',
				title: '通報',
				body: '参加者のアイコンの旗、または下の「通報」から運営に通報できます。通報は運営にだけ届き、相手には知らされません。'
			},
			{
				icon: 'shield',
				title: '何も残さない',
				body: '録音・字幕・コメント・絵文字は保存しません。Space が終わると消えます。'
			}
		]
	},
	legal: {
		terms: '利用規約',
		privacy: 'プライバシーポリシー',
		lastUpdated: (date: string) => `最終更新日：${date}`,
		contents: '目次',
		consent: {
			before: 'はじめると、Nagi と Nagi Space の',
			between: '・',
			after: 'に同意したものとみなします。'
		}
	},
	landing: {
		eyebrow: 'Nagi の音声チャット',
		title: 'Nagi のみんなと、声でゆるくおしゃべり',
		lead: 'Nagi Space は、Nagi の利用者が集まって話したり聴いたりできる音声チャットです。聴くだけでも、絵文字を送るだけでも大丈夫。全肯定botたんも会話に呼べます。',
		start: 'Nagi のアカウントではじめる',
		noAccount: 'Nagi のアカウントをお持ちでないかたは',
		openNagi: 'Nagi へ',
		featuresTitle: 'できること',
		features: [
			{
				title: '声で集まる',
				body: 'ホストが Space を開くと、Nagi の利用者なら誰でも入れます。話したい人はリクエストして、ホストが承認するとスピーカーになれます。'
			},
			{
				title: '聴くだけ、絵文字だけでも',
				body: 'マイクを使わずに聴いていられます。気持ちは絵文字で届けられます。'
			},
			{
				title: 'botたんを呼べる',
				body: 'ホストはいつでも全肯定botたんを会話に呼べます。botたんは3Dで登場して、みんなの話に答えます。'
			}
		],
		safetyTitle: '安心して使えるように',
		safety: [
			{
				title: 'Nagi の利用者だけ',
				body: 'Nagi のアカウントでログインした人だけが入れます。'
			},
			{
				title: '何も残さない',
				body: '話した内容は字幕で表示されますが、録音も字幕も保存しません。Space が終わると消えます。'
			}
		],
		closing: 'さっそく Space をのぞいてみませんか？',
		sampleTitle: '金曜の夜のおしゃべり',
		sampleAlt: 'Space の画面の見本'
	},
	home: {
		loginLink: 'ログイン',
		signedInAs: 'ログイン中',
		startSpace: 'Space を始める',
		liveSpaces: '開催中の Space',
		noSpaces: 'いま開催中の Space はありません。',
		speakers: (n: number) => `スピーカー ${n}人`,
		listeners: (n: number) => `聴いている人 ${n}人`,
		botPresent: 'botたん参加中',
		unregistered:
			'Nagi Space は Nagi に登録している人が使えます。Nagi でプロフィールを作るか、投稿してから戻ってきてください。',
		openNagi: 'Nagi を開く',
		unknown: 'Nagi の登録を確認できませんでした。少し待ってから再読み込みしてください。',
		reload: '再読み込み'
	},
	ops: {
		title: '利用状況',
		updated: (time: string) => `${time} 時点`,
		botNow: 'botたんのいま',
		usedOf: (used: number, max: number) => `${max}中${used}`,
		status: { available: '呼べる', busy: 'いっぱい', resting: 'お休み中' },
		restingNote: 'space-agent から通知が無いか、convo に届いていません。',
		botHistory: 'botたんの使用状況',
		rangeLabel: '期間',
		ranges: { '24h': '24時間', '7d': '7日', '30d': '30日', '90d': '90日' },
		peak: '使用数の最大',
		fullTime: '満員だった時間',
		rejectedBotSpace: 'botたんSpace の作成を断った回数',
		rejectedInvite: '招待を断った回数',
		inviteNote:
			'パブリックSpace の招待は、いっぱいの間はボタンを押せないため、実際に呼びたかった数より少なく出ます。',
		recordedHours: (n: number, total: number) => `記録のある時間 ${n} / ${total}`,
		usageChart: '1時間ごとの使用数',
		fullChart: '1時間ごとの満員だった分数',
		legendPeak: '最大',
		legendAverage: '平均',
		legendMax: '上限',
		legendNoRecord: '記録なし',
		legendFull: '満員',
		legendResting: 'お休み中',
		byHourOfDay: '時間帯ごと（日本時間）',
		byHourAverage: '時間帯ごとの平均の使用数',
		showTable: '表で見る',
		hourOfDay: '時間帯',
		average: '平均の使用数',
		fullTotal: '満員の合計',
		rejected: '断った回数（作成・招待）',
		noRecord: '記録なし',
		hourLabel: (h: number) => `${h}時`,
		minutes: (m: number) =>
			m >= 60 ? `${Math.floor(m / 60)}時間${Math.round(m % 60)}分` : `${Math.round(m)}分`,
		minuteTick: (m: number) => `${m}分`,
		count: (n: number) => `${n}回`,
		usageTip: (time: string, peak: number, average: string, max: number) =>
			`${time} 最大${peak}・平均${average}（上限${max}）`,
		fullTip: (time: string, full: string, resting: string) =>
			`${time} 満員${full}・お休み中${resting}`,
		hourOfDayTip: (hour: string, average: string, full: string) =>
			`${hour} 平均${average}・満員${full}`,
		pair: (a: string, b: string) => `${a}・${b}`,
		spacesTitle: (days: number) => `Space の開催（過去${days}日）`,
		kindPublic: 'パブリックSpace',
		kindBot: 'botたんSpace',
		opened: '開催数',
		concurrentPeak: '同時開催数の最大',
		concurrentChart: '1時間ごとの同時開催数',
		openedByHour: '時間帯ごとの開催数',
		spaceTip: (time: string, pub: number, bot: number) => `${time} パブリック${pub}・botたん${bot}`
	}
};

const en: typeof ja = {
	common: {
		busy: 'Working'
	},
	settings: {
		open: 'Display settings',
		theme: 'Theme',
		system: 'Match device',
		light: 'Light',
		dark: 'Dark',
		language: 'Language',
		close: 'Close'
	},
	login: {
		title: 'Log in',
		lead: 'Log in with your Nagi account (AT Protocol handle).',
		handleLabel: 'Handle',
		handlePlaceholder: 'example.bsky.social',
		submit: 'Log in',
		noAccount: "Don't have a Nagi account?",
		openNagi: 'Go to Nagi',
		errors: {
			handle: 'Enter your handle.',
			authorize: 'Could not start logging in with this handle. Check the spelling.',
			callback: 'Could not finish logging in. Please try again.'
		}
	},
	logout: 'Log out',
	newSpace: {
		title: 'Start a Space',
		titleLabel: 'Title',
		kindLabel: 'Type',
		kindPublic: 'Public Space',
		kindPublicHint: 'Listed for everyone on Nagi to come and listen.',
		kindBot: 'bot-tan Space',
		kindBotHint: 'Just you and bot-tan. Nobody else can see it.',
		submit: 'Start',
		cancel: 'Cancel',
		share: 'Share to Nagi',
		shareHint: 'Posts to your Nagi with a link card to this Space.',
		shareTextLabel: 'Post text',
		shareDefault: (title: string) => `I started a Space: "${title}"`,
		errors: {
			empty: 'Enter a title.',
			tooLong: 'The title is too long.',
			kind: 'Choose a type.',
			botBusy: 'bot-tan is busy right now. Please try again in a moment.',
			botResting: 'bot-tan is taking a break right now. Please try again later.',
			roomFailed: 'Could not start the Space. Please try again.',
			notAllowed: 'Only some people can start Spaces right now.',
			shareEmpty: 'Enter the text to post.',
			shareTooLong: 'The post text is too long.'
		},
		notAllowed: 'Only some people can start Spaces right now. Please check back later.',
		active: 'You already have a live Space.',
		backToActive: 'Back to your Space'
	},
	space: {
		botSpaceTitle: 'Chat with bot-tan',
		backHome: 'Back to top',
		noListeners: 'No listeners yet.',
		loginLead: 'Log in with your Nagi account to listen and talk in this Space.',
		botLoading: 'Loading bot-tan',
		micMuted: 'Mic off',
		speakers: 'Speakers',
		listeners: 'Listeners',
		actions: 'Space actions',
		micFailed: 'Could not switch the microphone. Please try again.',
		short: {
			unmute: 'Mic',
			mute: 'Mute',
			emoji: 'React',
			request: 'Request',
			cancel: 'Cancel',
			toListener: 'Listen',
			report: 'Report',
			leave: 'Leave',
			end: 'End'
		},
		host: 'Host',
		speaker: 'Speaker',
		listener: 'Listener',
		connecting: 'Connecting…',
		reconnecting: 'Reconnecting…',
		connected: 'Connected',
		disconnected: 'Disconnected',
		micOn: 'Turn on mic',
		micOff: 'Mute',
		participants: 'Participants',
		notFound: 'This Space could not be found.',
		ended: 'This Space has ended.',
		loginToJoin: 'Log in to join',
		unregistered: 'Join Nagi to enter this Space.',
		startAudio: 'Tap to hear audio',
		sounds: 'Sound effects',
		end: 'End Space',
		shareFailed: 'Could not share to Nagi. Your Space is still live.',
		stage: {
			request: 'Request to speak',
			cancel: 'Cancel request',
			requested: 'Waiting for the host to approve.',
			invited: 'You were invited to speak.',
			acceptInvite: 'Accept',
			declineInvite: 'Decline',
			transcriptionNotice: 'What speakers say is shown to everyone as captions.',
			allowMic: 'Allow mic and start speaking',
			micDenied: 'You need to allow the mic to speak.',
			leave: 'Back to listening',
			requests: 'Requests to speak',
			noRequests: 'No requests right now.',
			manage: 'Manage participants',
			approve: 'Approve',
			invite: 'Invite',
			revoke: 'Move to listeners',
			speakersFull: 'The speaker limit has been reached.',
			mute: 'Mute',
			kick: 'Remove',
			kickConfirm: 'Remove from this Space and block them from rejoining.',
			kickCancel: 'Cancel',
			acceptRequests: 'Accept speaking requests',
			requestsClosedHost: 'Speaking requests are off. You can still invite listeners.',
			requestsClosed: 'The host is not taking speaking requests right now.',
			failed: 'Something went wrong. Please try again.'
		},
		shareRetry: 'Try sharing again',
		shareDone: 'Shared to Nagi.',
		leave: 'Leave',
		hostAway: 'Waiting for the host to reconnect',
		full: 'This Space is full.',
		removed: 'The host removed you from this Space. You cannot rejoin it.',
		bot: 'bot-tan',
		botControls: {
			title: 'bot-tan',
			hint: 'The host can invite bot-tan into the conversation at any time.',
			failed: 'Could not invite bot-tan. Please try again.',
			invite: 'Invite bot-tan',
			remove: 'Ask bot-tan to leave',
			reinvite: 'Invite again',
			busy: 'bot-tan is busy right now. You can invite them when they are free.',
			resting: 'bot-tan is taking a break right now. You can invite them when they are back.',
			joining: 'Inviting bot-tan…',
			left: 'bot-tan left because the connection was lost. You can invite them again.'
		},
		captions: {
			title: 'Captions and comments',
			notice:
				'What the host and speakers say is shown to everyone as captions, along with comments. Nothing is saved.',
			ownHidden:
				'Captions of what you say are not shown on your own screen (others still see them).',
			paused: 'Captions are paused.',
			empty: 'No captions or comments yet.',
			separator: ': '
		},
		comment: {
			label: 'Comment',
			placeholder: 'Say something short',
			send: 'Send',
			remaining: (n: number) => `${n} left`,
			tooLong: (n: number) => `Up to ${n} characters`,
			rateLimited: 'Please wait a moment before sending.',
			failed: 'Could not send the comment. Please try again.',
			mark: 'Comment'
		},
		emoji: {
			sheet: 'Reactions',
			open: 'Reactions',
			search: 'Search emoji',
			favorites: 'Favorites',
			recent: 'Recently used',
			quick: 'Frequently used emoji',
			custom: 'Custom emoji',
			unicode: 'Emoji',
			none: 'No results',
			close: 'Close',
			rateLimited: 'Please wait a moment before sending more.',
			failed: 'Could not send. Please try again.'
		},
		report: {
			space: 'Report this Space',
			member: 'Report',
			about: (name: string) => `Report ${name}`,
			title: 'Report to the Nagi team',
			lead: 'Reports go only to the team and are not shared with the other person. No audio or captions are sent.',
			reason: 'Reason',
			reasons: {
				spam: 'Spam or advertising',
				harassment: 'Abusive or harassing',
				sensitive: 'Inappropriate or sensitive',
				botResponse: 'Feedback on bot-tan',
				other: 'Other'
			},
			comment: 'Details (optional)',
			submit: 'Send',
			cancel: 'Cancel',
			sent: 'Report sent.',
			close: 'Close',
			failed: 'Could not send the report. Please try again.',
			rateLimited: 'Too many reports. Please try again later.'
		},
		banned: 'You cannot join this Space.',
		endedTimeLimit: 'This Space ended because it reached the time limit.',
		speaking: 'Speaking'
	},
	help: {
		open: 'Help',
		title: 'How to use Nagi Space',
		close: 'Close',
		items: [
			{
				icon: 'headphones',
				title: 'Listen',
				body: 'Pick a Space from the list and you can listen right away. If you hear nothing, tap "Tap to hear audio". Short sounds let you know when someone joins, comments, or reacts. Turn them off with the speaker button under the title.'
			},
			{
				icon: 'hand',
				title: 'Speak',
				body: 'Use "Request" at the bottom to ask the host. Once approved, you become a speaker. While the host has turned requests off, you can only become a speaker by invitation. You can mute your mic at any time.'
			},
			{
				icon: 'smile',
				title: 'Reactions',
				body: 'From "React" you can send emoji and comments of up to 30 characters. Everyone in the Space sees them. If you send too many in a row, you will need to wait a moment.'
			},
			{
				icon: 'sparkle',
				title: 'bot-tan',
				body: 'The host can invite the ever-affirming bot-tan at any time. bot-tan replies to what people say out loud. It does not read comments.'
			},
			{
				icon: 'captions',
				title: 'Captions and comments',
				body: 'What the host and speakers say becomes captions, shown to everyone together with comments.'
			},
			{
				icon: 'flag',
				title: 'Report',
				body: 'Use the flag on a participant or "Report" at the bottom to tell the team. Reports go only to the team; the other person is not told.'
			},
			{
				icon: 'shield',
				title: 'Nothing is kept',
				body: 'Audio, captions, comments and emoji are not saved. Everything disappears when the Space ends.'
			}
		]
	},
	legal: {
		terms: 'Terms',
		privacy: 'Privacy Policy',
		lastUpdated: (date: string) => `Last updated: ${date}`,
		contents: 'Contents',
		consent: {
			before: 'By continuing, you agree to the Nagi and Nagi Space ',
			between: ' and ',
			after: '.'
		}
	},
	landing: {
		eyebrow: 'Voice chat for Nagi',
		title: 'Hang out and talk with the Nagi community',
		lead: 'Nagi Space is a voice chat where Nagi users gather to talk and listen. You can just listen, or join in with emoji. The ever-affirming bot-tan can join the conversation too.',
		start: 'Get started with your Nagi account',
		noAccount: "Don't have a Nagi account?",
		openNagi: 'Go to Nagi',
		featuresTitle: 'What you can do',
		features: [
			{
				title: 'Gather by voice',
				body: 'When a host opens a Space, any Nagi user can come in. Ask to speak, and once the host approves, you become a speaker.'
			},
			{
				title: 'Just listen, or send emoji',
				body: 'Listen without a microphone, and share how you feel with emoji.'
			},
			{
				title: 'Invite bot-tan',
				body: 'The host can invite the ever-affirming bot-tan at any time. bot-tan appears in 3D and responds to everyone.'
			}
		],
		safetyTitle: 'Made to feel safe',
		safety: [
			{
				title: 'Nagi users only',
				body: 'Only people who log in with a Nagi account can come in.'
			},
			{
				title: 'Nothing is kept',
				body: 'What people say appears as captions, but no audio or captions are saved. Everything disappears when the Space ends.'
			}
		],
		closing: 'Why not drop into a Space?',
		sampleTitle: 'Friday night chat',
		sampleAlt: 'A sample of the Space screen'
	},
	home: {
		loginLink: 'Log in',
		signedInAs: 'Logged in',
		startSpace: 'Start a Space',
		liveSpaces: 'Live Spaces',
		noSpaces: 'No Spaces are live right now.',
		speakers: (n: number) => `${n} speaking`,
		listeners: (n: number) => `${n} listening`,
		botPresent: 'bot-tan is here',
		unregistered:
			'Nagi Space is for people who use Nagi. Create a profile or post on Nagi, then come back.',
		openNagi: 'Open Nagi',
		unknown: 'Could not confirm your Nagi registration. Please wait a moment and reload.',
		reload: 'Reload'
	},
	ops: {
		title: 'Usage',
		updated: (time: string) => `As of ${time}`,
		botNow: 'bot-tan now',
		usedOf: (used: number, max: number) => `${used} of ${max}`,
		status: { available: 'Available', busy: 'Full', resting: 'Resting' },
		restingNote: 'No report from space-agent, or convo is unreachable.',
		botHistory: 'bot-tan usage',
		rangeLabel: 'Range',
		ranges: { '24h': '24 hours', '7d': '7 days', '30d': '30 days', '90d': '90 days' },
		peak: 'Peak sessions',
		fullTime: 'Time at capacity',
		rejectedBotSpace: 'bot-tan Spaces refused',
		rejectedInvite: 'Invites refused',
		inviteNote:
			'Invites to public Spaces are undercounted: the invite button is disabled while bot-tan is full.',
		recordedHours: (n: number, total: number) => `Hours with data ${n} / ${total}`,
		usageChart: 'Sessions per hour',
		fullChart: 'Minutes at capacity per hour',
		legendPeak: 'Peak',
		legendAverage: 'Average',
		legendMax: 'Limit',
		legendNoRecord: 'No data',
		legendFull: 'Full',
		legendResting: 'Resting',
		byHourOfDay: 'By hour of day (JST)',
		byHourAverage: 'Average sessions by hour of day',
		showTable: 'Show table',
		hourOfDay: 'Hour',
		average: 'Average sessions',
		fullTotal: 'Total at capacity',
		rejected: 'Refused (Spaces / invites)',
		noRecord: 'No data',
		hourLabel: (h: number) => `${h}:00`,
		minutes: (m: number) =>
			m >= 60 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m)}m`,
		minuteTick: (m: number) => `${m}m`,
		count: (n: number) => `${n}`,
		usageTip: (time: string, peak: number, average: string, max: number) =>
			`${time} peak ${peak}, average ${average} (limit ${max})`,
		fullTip: (time: string, full: string, resting: string) =>
			`${time} full ${full}, resting ${resting}`,
		hourOfDayTip: (hour: string, average: string, full: string) =>
			`${hour} average ${average}, full ${full}`,
		pair: (a: string, b: string) => `${a} · ${b}`,
		spacesTitle: (days: number) => `Spaces (last ${days} days)`,
		kindPublic: 'Public Spaces',
		kindBot: 'bot-tan Spaces',
		opened: 'Started',
		concurrentPeak: 'Peak concurrent',
		concurrentChart: 'Concurrent Spaces per hour',
		openedByHour: 'Spaces started by hour of day',
		spaceTip: (time: string, pub: number, bot: number) => `${time} public ${pub}, bot-tan ${bot}`
	}
};

export const messages: Record<Locale, typeof ja> = { ja, en };

export const LOCALE_COOKIE = 'ns_locale';

export function isLocale(value: unknown): value is Locale {
	return value === 'ja' || value === 'en';
}

/** Accept-Language から表示言語を決める。日本語以外は英語（LOOK-06）。 */
export function detectLocale(acceptLanguage: string | null): Locale {
	const first = acceptLanguage?.split(',')[0]?.trim().toLowerCase() ?? '';
	return first.startsWith('ja') ? 'ja' : 'en';
}
