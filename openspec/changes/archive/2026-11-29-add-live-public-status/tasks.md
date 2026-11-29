# Tasks

## 1. 仕様

- [x] 1.1 差分仕様を `openspec validate add-live-public-status --strict` で検証する。

## 2. API

- [x] 2.1 `GET /api/live` を加え、パブリックSpaceだけを `lifecycle.enforce` を通して数え、真偽値だけを返す。
- [x] 2.2 Nagiのoriginにだけ `Access-Control-Allow-Origin` と `Vary: Origin` を付け、`Cache-Control: public, max-age=30` を付ける。
- [x] 2.3 開催中・botたんSpaceだけ・期限切れ・他のoriginの各場合をテストで確かめる。

## 3. 仕上げ

- [x] 3.1 主仕様（space-lifecycle）と design.md に反映し、型検査・テスト・OpenSpec検証を通す。
