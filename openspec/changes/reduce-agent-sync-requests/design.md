# Design

## 課題

space-agent は `sync_interval_s`（既定3秒）ごとに `POST /agent/sync` を呼ぶ。同期は、convo の空きを知らせることと、開催中の Space の一覧（字幕と botたんのトークン付き）を受け取ることを兼ねている（nagi-space-initial design.md D5）。Space が無い時間も同じ間隔で呼ぶので、Vercel の CDN Requests と関数の実行が1日約2.9万回ずつ増える。Hobby プランの上限（月100万）は Nagi Web クライアントと共有している。

## D1. room の有無で同期の間隔を変える

space-agent は3秒ごとに次を判断し、当てはまるときだけ同期する。

1. 前回の同期の成功から60秒（`IDLE_SYNC_INTERVAL_S`）たった
2. 受け持っている Space がある
3. LiveKit の API キーが無い、まだ LiveKit の URL を知らない（最初の同期の前）、または LiveKit に届かない
4. LiveKit に room が1つ以上ある
5. convo の空き（自宅の中で3秒ごとに確かめる）が、前回知らせた値から変わった

room は Space の作成時に作られ（`src/routes/spaces/new/+page.server.ts`）、終了時に消される（`lifecycle.ts`）。そのため「room がある」は「開催中の Space がある」をほぼ表し、作成から3秒以内に同期が走る。ホストの招待（`space:bot:<id>`）は開催中にしか起きないので、そのあいだは3秒ごとに同期していて遅れない。5 があるので、何も無い時間に convo が止まった・戻ったときも、Nagi Space の空きは3秒ほどで変わる（botたんSpace の作成の判断が古い空きで行われない）。

**採らなかった案**

- **long polling**：`/agent/sync` を変化があるまで保留する。API キーは要らないが、Vercel の関数が待つ時間も実行時間として数えられ、サーバーのインスタンスをまたいで変化を知らせる仕組みも要る。
- **空きの変化と Space の有無だけ同期**：Space の作成・招待は Vercel 側で起きるので、space-agent からは Vercel に聞かないと分からない。

room の一覧は LiveKit の Twirp API（`/twirp/livekit.RoomService/ListRooms`）を、`roomList` だけを許した有効期限の短いトークンで呼ぶ。`livekit-api` パッケージは使わず、標準ライブラリの HMAC で JWT を作る（依存を増やさないため）。LiveKit の URL は同期の応答の `livekitUrl`（`wss://` を `https://` に直す）を使い、環境変数を増やさない。

## D2. 空きの期限を90秒にする

`bot:capacity` の期限（`AGENT_STALE_SECONDS`）を15秒から90秒にする。何も無いときの同期間隔60秒に、1回の失敗と応答の遅れを足した余裕を持たせる。期限内でも convo に届かないと分かれば、space-agent は上限0を知らせるので、convo の障害が「お休み中」に出るまでの時間は、Space があるあいだは今と変わらない。延びるのは space-agent そのものが止まった場合で、最大90秒になる（BOT-06）。

## D3. 集計を時間で重み付けする

OPS-03 は、1時間の前半が使用数1・後半が3なら平均およそ2になることを求めている。集計は通知の回数で平均を取るので、3秒ごとと60秒ごとが混ざると、3秒ごとの時間（Space があるとき）に偏る。

space-agent は、前回の同期の成功からの秒数を `elapsedS` として知らせる（起動後の最初の同期では送らない）。サーバーは `round(elapsedS / 3)` を1〜30に収めた重み（送られないときは1）を `bot_usage_sample` に渡し、`samples`・`used_sum`・`full_samples`・`resting_samples` に重みを掛けて足す。3秒を1つとするので、これまでの行とそのまま比べられる。重みは同期を受けた時の行にまとめて足すので、時の境目をまたぐ60秒分が次の時に入ることがあるが、1時間の集計への影響は小さい。

## 失敗時の扱い

- LiveKit に届かない・API キーの誤り：3秒ごとに同期する（今の動き）。ログに1回だけ警告を出す。
- 同期の失敗：前回の成功からの時間が延びるだけで、次の3秒で再び試す（今と同じ）。
- `0004` を適用する前にデプロイした場合：`bot_usage_sample` の呼び出しが失敗し、集計だけが抜ける（OPS-03 の「集計の失敗で同期を止めない」）。

## 個人情報の境界・外部サービス

- 自宅の space-agent に LiveKit の API キーと秘密を置く。この秘密で LiveKit のどの権限のトークンも作れるので、`AGENT_SECRET` と同じく自宅のマシンの外に出さない（2026-11-29 利用者と決定）。
- room の一覧で受け取るのは room 名（Space の ID）と metadata だけで、保存しない。
- Vercel：Nagi Space の CDN Requests と関数の実行は、何も無い時間は1日1,440回になる。
- LiveKit：`ListRooms` を3秒ごとに呼ぶ（毎分20回、1日28,800回）。LiveKit Cloud の Server API（RoomService）は、プランによらずプロジェクトごとに毎分1,000回までで、Nagi Space のサーバーの `createRoom`・`updateParticipant`・`sendData` などと分け合う。毎分20回はその2%。Server API の呼び出しは従量課金の項目に無い（2026-11-29、LiveKit の Quotas and limits・Billing・Pricing のページで確認）。上限に当たって `ListRooms` が失敗しても、3秒ごとに同期する今の動きに戻るだけである。
