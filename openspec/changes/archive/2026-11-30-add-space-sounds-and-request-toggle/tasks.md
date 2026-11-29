# Tasks

## 1. 参加希望の受け付けの切り替え（サーバー）

- [x] 1.1 `Stage` に受け付けの状態（`space:requests-closed:<id>`）の読み書きを加え、閉じるときにリクエストのキーだけを消して room 全員に `stage.changed` を送る。`request` は閉じている間 `requestsClosed` で断り、`clear` で状態も消す。`stage` の単体テストで、閉じる・開く・閉じている間のリクエストの拒否・申し出が残ること・終了で消えることを確かめる
- [x] 1.2 room 全員宛ての制御通知を `SpaceRooms` で送れるようにする（宛先を省いた `stage.changed`）。`livekit.test.ts` で宛先が付かないことを確かめる
- [x] 1.3 `POST /s/<id>/stage` に `closeRequests`／`openRequests` を加え、ホスト以外と botたんSpace は拒否する。`GET` の応答に `requestsOpen` を加える。ルートのテスト（または integration テスト）で、スピーカーが呼ぶと 403 で状態が変わらないことを確かめる

## 2. 参加希望の受け付けの切り替え（画面）

- [x] 2.1 `StageModel` の状態に `requestsOpen` を加え、`requestsClosed` のエラーを表示用の文言に対応させる。`messages.ts` に日英の文言（切り替えのラベル・「今は参加希望を受け付けていません」）を加え、`messages.test.ts`・`hardcoded.test.ts` が通ることを確かめる
- [x] 2.2 ホストの `StageControls` のリクエスト欄に受け付けの切り替え（スイッチ、応答待ちはスピナー）を置く。聴衆の `ActionBar` の「発話をリクエスト」を受け付けない間は無効にし、理由を表示する。Playwright で、ホストが閉じると聴衆のリクエスト中の表示が戻りボタンが無効になること、招待は通ることを確かめる

## 3. 効果音

- [x] 3.1 Web Audio API で種類ごとの効果音を合成し、オン・オフ（localStorage、失敗時はメモリ）と種類ごとの2秒の間引きを持つモジュールを作る。単体テストで、オフのとき・2秒以内の2回目・`AudioContext` が使えないときに鳴らさないことを確かめる
- [x] 3.2 `SpaceConnection` で入室のきっかけを出す（自分・`agent:captions`・接続時点の参加者・30秒以内に退室した同じ identity を除く）。単体テストまたは Playwright で、後から入った人でだけ鳴らす判断が出ることを確かめる
- [x] 3.3 コメント・絵文字の音を、ミュートと自分の分を除いたあとで鳴らす。参加希望の音をホストの `StageModel` の更新で新しい DID が増えたときに、承認・招待の音を `stage.offer` で鳴らす。botたんSpaceでは鳴らさない。Playwright で鳴らす関数の呼び出し（テスト用のフック）を見て、聞く人の分け方を確かめる
- [x] 3.4 パブリックSpaceの見出しに効果音のオン・オフのトグル（`aria-pressed`・ラベル付き）を置き、日英の文言を加える。Playwright で、切り替えが再読み込み後も保たれ、botたんSpaceに出ないことを確かめる

## 4. ヘルプと仕上げ

- [x] 4.1 `HelpDialog` に効果音とオン・オフ、参加希望を止めている間は招待でだけ話せることを日英で加える。`npm run check` と既存のテストが通ることを確かめる
- [x] 4.2 `npx --yes @fission-ai/openspec@1.17.0 validate --all --strict --no-interactive` が通ることを確かめる

## Workflow follow-up

- 実装と確認が済んだら、この change をアーカイブして `space-sounds` を確定した仕様に加え、`space-participation`・`space-help` を書き換える。
- 本番にデプロイしたあと、PC とスマートフォンで実際に音を聞き、利用者の操作のあとで鳴ること・音の大きさと聞き分けやすさを確かめる（E2E では鳴らす判断までしか確かめられないため）。
