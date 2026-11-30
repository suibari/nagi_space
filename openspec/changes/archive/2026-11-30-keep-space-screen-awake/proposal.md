# Proposal

## Why

スマートフォンで Space を聴いたり字幕を読んだりしていると、画面を操作しない間に端末が自動で画面をロックする。

## What Changes

- 入室中に Space 画面を表示している間、対応ブラウザに画面の自動ロックの抑止を求める。
- 画面を離れたときや退室時に解除する。手動ロック後の通話継続は対象外とする。

## Capabilities

### New Capabilities

### Modified Capabilities

- `space-participation` の入室中の振る舞いに画面の自動ロックの抑止を追加する。

## Impact

対象は Nagi Space のクライアント。Nagi Web クライアント、Nagi AppView、bot-tan-convo への変更は発生しない。
