# Spec Delta

## ADDED Requirements

### Requirement: LIFE-10 開催状況の公開API

Nagi Spaceは、開催中のパブリックSpaceが1つ以上あるかを `GET /api/live` で `{"live": true}` または `{"live": false}` として返さなければならない（MUST）。応答にタイトル・ホスト・人数・件数・SpaceのIDを含めてはならない（MUST NOT）。ログインを求めず、閲覧者のログイン状態によって答えを変えない。botたんSpaceと開催時間の上限を過ぎたSpaceは数えない。CORSはNagi Webクライアントのorigin（`https://nagi.suibari.com`）だけに許可し、資格情報の送信は許可しない。応答は30秒以内の共有キャッシュを許可する。

#### Scenario: パブリックSpaceが開催中

- **WHEN** 誰かがパブリックSpaceを開催している状態で、Nagiのoriginから `GET /api/live` を呼ぶ
- **THEN** `{"live": true}` が返り、`Access-Control-Allow-Origin` がNagiのoriginになる
- **AND** 応答にSpaceのタイトル・ホスト・人数は含まれない

#### Scenario: botたんSpaceだけが開催中

- **WHEN** botたんSpaceだけが開催中で、`GET /api/live` を呼ぶ
- **THEN** `{"live": false}` が返る

#### Scenario: 開催時間の上限を過ぎたSpace

- **WHEN** 開催時間の上限を過ぎたパブリックSpaceしか残っていない
- **THEN** `{"live": false}` が返る

#### Scenario: 他のoriginからの呼び出し

- **WHEN** Nagi以外のoriginのページが `GET /api/live` を呼ぶ
- **THEN** 応答に `Access-Control-Allow-Origin` が付かず、ブラウザはそのページに結果を渡さない
