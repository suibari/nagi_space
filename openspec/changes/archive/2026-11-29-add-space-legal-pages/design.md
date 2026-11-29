# Design

## Context

- Nagi 本体（nagi_client）には `/terms`・`/privacy` がある。章立ては利用規約が17章、ポリシーが12章で、連絡先は `contact@suibari.com`・`https://suibari.com`。最終更新日は `src/lib/legal/meta.ts` の1か所で管理している。Nagi Space への言及は無い（本リポジトリから nagi_client の作業ツリーを読んで確認した範囲）。
- Nagi Space の保存先・送信先は nagi-space-initial の design.md D1・D8・D9 に記録されている。次の値はコードで確認した：
  - Cookie：`ns_sid`（30日）、`ns_locale`（1年）
  - ブラウザのストレージ：テーマ、最近使った絵文字
- LiveKit は現在 LiveKit Cloud を使う（`notes/release-runbook.md` 4章）。セルフホストに移ると送信先が変わる（D10）。
- botたんの言語モデル（Gemma 4 26B-A4B を llama-server で実行）と音声認識（Whisper）は、bot-tan-convo の README では自宅の GPU マシンで動く。音声合成の実行場所は、本リポジトリからは確かめていない。
- 調べもの（BOT-13・BOT-14）は Wikipedia と、Tavily・Exa の Web 検索を使う。送るのは検索の言葉だけ。

## Goals / Non-Goals

**Goals:**
- 本文は Nagi 本体に任せ、Nagi Space で増える事項だけを短く書く。
- ポリシーの記載と、保存・送信の要件（LIFE-07・TRANS-04・COMM-04・BOT-07・BOT-08・BOT-14）を一致させる。

**Non-Goals:**
- Nagi 本体の章を写すこと。
- 同意の記録や、規約の版ごとの再同意。

## Decisions

### D1. ページは `/terms` と `/privacy` の2つ。Svelte コンポーネントに日本語版と英語版を分けて書く

Nagi と同じ形（`TermsJa.svelte`・`TermsEn.svelte` などを言語で切り替える）にする。最終更新日と連絡先は `src/lib/legal/meta.ts` の1か所に置く。
- **理由**：法的な文章は段落の構成が言語ごとに違うので、`messages.ts` の短い文言と同じ辞書に入れると読みにくい。Nagi と同じ URL にしておくと、利用者が見当をつけやすい。
- **代替案**：1ページに両方を載せる `/legal`。短くはなるが、Nagi 本体のリンク先と対にしにくい。

### D2. 同意はチェックボックスを置かず、ログインの操作の近くに示す（2026-11-29 利用者と決定）

チェックボックスで同意を取っても、その記録を保存しなければ後から示せない。記録を保存すると、LIFE-07 で決めた保存する項目が増える。そのため、ログインの操作の近くに一文で示す。Nagi 本体のログインで同意を得ている前提にも合う。

### D3. 送信先は、事業者の名前と目的と送る情報を書く

| 送信先 | 目的 | 送る情報 | 所在 |
|---|---|---|---|
| LiveKit Cloud | 音声の中継（SFU） | 音声、表示名・DID・ロールなど参加者の情報、絵文字とコメントの配信 | 米国の事業者（LiveKit Incorporated）。参加者は最寄りの拠点につながり、地域の固定は Scale 以上のプランだけなので、音声が日本の外の拠点を通ることがある |
| Vercel | アプリの配信とサーバーの処理 | アクセス時の IP アドレス・URL など、Vercel が残すアクセスの記録 | 米国の事業者。実行時のログの保持は Hobby 1時間・Pro 1日。IP アドレスを含む記録の保持期間は Vercel のポリシーに具体的な記載が無い |
| 運営者の自宅のサーバー | 保存（PostgREST）、文字起こし、botたん | D9 の保存項目、スピーカーとbotたんの音声 | 日本 |
| Cloudflare | 自宅のサーバーへの通信の中継、botたんの3Dモデルの配信（R2） | 通信の内容（暗号化）、アクセスの記録 | 米国の事業者 |
| Nagi AppView・利用者の PDS | 登録の確認、開始時のシェア、通報、botたんSpaceでのホストの投稿の読み取り | DID、シェアの本文、通報の理由 | — |
| Wikipedia・Tavily・Exa | botたんの調べもの | 検索の言葉だけ | — |

- 出典（2026-11-29 確認）：LiveKit は https://livekit.com/legal/privacy-policy（米国で処理）、https://docs.livekit.io/deploy/admin/regions.md（最寄りの拠点）、https://docs.livekit.io/deploy/admin/regions/region-pinning.md（Scale 以上）。Vercel は https://vercel.com/docs/logs/runtime・https://vercel.com/docs/limits（ログの保持）、https://vercel.com/legal/privacy-policy（IP アドレスの収集）。
- 外部送信規律（電気通信事業法 第27条の12）は、アクセス解析・広告のタグを入れない方針（nagi-space-initial D8）で対象外にしている。このページは、外部送信規律に基づく公表としてではなく、プライバシーポリシーの一部として送信先を書く。

### D4. 「AI に送らない」は確かめた範囲だけを書く

音声合成の実行場所は convo の設定で確認してから書く（tasks 1.1）。確かめられないものは「運営者の管理するマシンで動く」とは書かない。

確認結果（2026-11-29、`~/work/bot-tan-convo/config.toml` と `src/bot_tan_convo/engines.py`）：言語モデル（llama-server `127.0.0.1:11436`）、音声合成（VOICEVOX `127.0.0.1:10101`・Irodori `127.0.0.1:10110`）、音声認識（Whisper はプロセス内、speech.cpp `127.0.0.1:10120`）、埋め込み（`127.0.0.1:11435`）はすべて convo と同じマシンで動く。外へ出るのは、記憶（Bot Memory API）と調べもの（検索の窓口）だけで、どちらも `config.local.toml` で運営者の LAN 内のサーバーを指す。検索の窓口がその先で Wikipedia・Tavily・Exa を呼ぶ（BOT-14）。Nagi Space の会話は記憶に書かない（BOT-07）。外部の AI API を呼ぶ箇所は無い。

### D5. 保存先に実際に書いているもの（tasks 1.3、2026-11-29 にコードから洗い出し）

nagi-space-initial D9 の表に加えて、次を保存先に書いている。ポリシーの「保存する情報」はこの一覧から書く。

| データ | 期間 |
|---|---|
| ログインのセッション（`app:session`）・OAuth のセッション（暗号化） | 30日・OAuth の期限まで |
| OAuth の途中の状態（暗号化） | 1時間 |
| 開催中の参加者と役割（DID・ロール）、発話のリクエスト（DID・表示名）、招待・承認、botたんの参加 | Space の終了で消す（`PresenceStore.clear`・`Stage.clear`） |
| Nagi から読んだ登録状態とプロフィール（ハンドル・表示名・アイコン）、ミュートの一覧、お気に入りの絵文字 | 5分（控え） |
| カスタム絵文字の情報 | 10分（控え） |
| convo の空き | 15秒 |

いずれも Space の終了後に残るのは D9 の開催情報（30日）だけで、LIFE-07 と食い違わない。

## Risks / Trade-offs

- [LiveKit をセルフホストに移すと、送信先の記載が古くなる] → `LIVEKIT_URL` を変えるときに LEGAL-02 を見直すよう、`notes/release-runbook.md` に一行足す。
- [Nagi 本体の URL や章番号が変わる] → 章番号は参照せず、ページの URL だけにリンクする。
- [本文が法的に十分かを本 change では保証できない] → 公開前に運営者が全文を読んで確定させる（tasks 4.1）。

## 本文の骨子（日本語）

実装時に、この骨子から本文を書く。

**追加条項**
1. はじめに：Nagi の利用規約が適用され、これは Nagi Space 固有の追加分。食い違うときは Nagi Space についてはこちらが優先する。
2. Nagi Space とは：Nagi のアカウントで入る音声の場。パブリックSpace と botたんSpace。
3. 公開範囲：パブリックSpaceは Nagi の利用者なら誰でも聴ける。開始時に Nagi へシェアされる。発言は字幕で全員に表示される。
4. 禁止事項：無断の録音・録画・保存・外部への配信。Nagi の禁止事項は音声・タイトル・コメントにも適用される。
5. 字幕と botたん：自動の文字起こしで誤りがある。botたんの返事は AI が作るもので、正確さを保証しない。
6. モデレーションと通報：ホストの権限、Nagi の通報窓口。
7. 提供の停止：個人の運用、無料枠と機器の都合で使えないことがある。
8. お問い合わせ。

**追加プライバシーポリシー**
1. はじめに：Nagi のプライバシーポリシーが適用され、これは追加分。
2. 保存する情報と期間（D9 の表）。
3. 保存しない情報：音声・字幕・コメント・リアクション・botたんとの会話。ログにも内容を残さない。
4. 端末に保存する情報：`ns_sid`（30日）、`ns_locale`（1年）、テーマ、最近の絵文字。
5. 外部への送信（D3 の表）。
6. botたんと AI：ホストの投稿の扱い（BOT-08）、調べものの扱い（BOT-14）、処理する場所。
7. アクセス解析・広告を使わない。
8. 変更とお問い合わせ。
