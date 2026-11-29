# Proposal

## Why

Nagi Webクライアントの左メニューに、Nagi Spaceへの入口「Space」を加える（nagi_client のchange `reorganize-side-nav`）。誰かがパブリックSpaceを開いているとき、Nagiにいる人がそれに気づけるよう、メニューに「開催中」を出したい。今は開催中の一覧をNagi Spaceのトップページでしか取れず、Nagiから問い合わせる手段が無い。

## What Changes

- 開催中のパブリックSpaceが1つ以上あるかだけを返す公開API `GET /api/live` を加える。
- 応答はタイトル・ホスト・人数・件数を含まない真偽値だけとする。ログインは不要で、閲覧者によって答えを変えない。
- NagiのoriginにだけCORSを許可し、短いキャッシュを付ける。
- botたんSpace（LIFE-02）と期限切れのSpace（LIFE-09）は数えない。

## Capabilities

### New Capabilities

### Modified Capabilities

- `space-lifecycle`：開催状況の公開API（LIFE-10）を加える。

## Impact

- `src/routes/api/live/+server.ts` を新設する。データベースのスキーマ・LiveKit・AppViewは変えない。
- 閲覧者を識別しないため、ミュート（PART-09）は反映しない。ミュートしている人のSpaceだけが開催中のとき、Nagiには「開催中」が出るが、一覧は空になる。
