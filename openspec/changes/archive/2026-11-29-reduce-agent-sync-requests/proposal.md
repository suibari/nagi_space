# Proposal

## Why

Vercel の CDN Requests（Hobby プランは月100万まで）が、Nagi と Nagi Space の合計で月の75%を超えた（2026-11-29）。Nagi Space の分は1日2〜2.5万あり、ほぼすべてが `POST /agent/sync` だった（Vercel のルート別の内訳で 13K、ほかのルートは数百）。自宅の space-agent が、開催中の Space が無いときも約3秒ごと（1日28,800回）に同期しているためである。

## What Changes

- **何も無いときは同期をまばらにする**：space-agent は、LiveKit に room が1つも無く、受け持っている Space も無いあいだは、60秒ごとにだけ同期する。room の有無は LiveKit の API（Vercel を通らない）で3秒ごとに確かめ、room ができたらすぐ同期する。Space は作成時に room を作るので、botたんSpace の作成から botたんが加わるまでの時間（BOT-01「数秒以内」）は変わらない。room があるあいだ・受け持っているあいだ・convo の空きが変わったときは、今どおり3秒以内に同期する。
- **LiveKit を確かめられないときは今どおり**：API キーを設定していない・LiveKit に届かないときは、3秒ごとに同期する。
- **空きの期限を延ばす**：同期がまばらになっても「お休み中」にならないよう、保存する空きの期限を15秒から90秒にする。space-agent が止まってから「botたんは今お休み中」（BOT-06）になるまでが、最大15秒から最大90秒に延びる。
- **集計を時間で重み付けする**：利用状況の集計（OPS-03）は、通知1回を1つと数えている。同期の間隔が変わっても平均や「上限に達していた時間」が偏らないよう、前回の同期からの秒数を一緒に知らせ、3秒を1つとして重み付けする。

## Capabilities

### New Capabilities

なし。

### Modified Capabilities

- `bot-tan-presence`：BOT-06（space-agent からの知らせが途絶えてから「お休み中」になるまでを90秒以内とする）。

## 非対象

- `/agent/sync` を long polling にすること（Vercel の関数の実行時間が増え、変化を知らせる仕組みが別に要る。design.md D1）
- Nagi Web クライアント（`/api/blob` の rewrite など）の CDN Requests を減らすこと
- 画面のポーリング（一覧の15秒・botたんの操作の5秒）の見直し（内訳では数百件で、効果が小さい）

## 影響

- **本リポジトリ**：space-agent（`agent/space_agent/`）、同期の受け口（`src/routes/agent/sync/`、`src/lib/server/bot/agent.ts`）、集計（`src/lib/server/ops/botUsage.ts`、`db/migrations/0004_*.sql`）、README。
- **外部サービス**：自宅の space-agent に LiveKit の API キーと秘密を置く（2026-11-29 利用者と決定）。Vercel の CDN Requests と関数の実行は、Nagi Space の分が1日約2.5万から、開催の多さにもよるが数千に減る見込み。LiveKit の API 呼び出しが3秒ごとに増える。
- **運用**：デプロイの前に `0004` を自宅DBに適用する（適用前の関数でも動くよう、新しい引数には既定値を付ける）。
