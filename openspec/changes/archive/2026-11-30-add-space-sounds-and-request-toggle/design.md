# Design

## Context

- 画面の通知は LiveKit のデータメッセージで届く（`room.svelte.ts`）。コメントと絵文字は `nagi-space.reaction`、発話の制御は `nagi-space.control`（`stage.offer` は本人に、`stage.changed` はホストにだけ届く。`stage.ts` の `#notifyHost`）。
- ミュートしている人の絵文字とコメントは、`Reactions.svelte` と `Captions.svelte` が `mutedDids` で画面ごとに除いている（PART-09）。
- 入室は LiveKit の `ParticipantConnected` で分かる。字幕の space-agent（`agent:captions`）は見えない参加者で、botたんは `bot:bot-tan`。
- 発話のリクエストは KV（`space:req:<id>:<did>`）に置き、終了時に `Stage.clear` で消す（LIFE-07）。
- 聴衆の「発話をリクエスト」は `ActionBar.svelte`、ホストのリクエスト一覧は `StageControls.svelte` にあり、どちらも `StageModel`（`GET /s/<id>/stage`）の状態を見る。

## Goals / Non-Goals

**Goals:**
- 音の素材ファイルやライブラリを足さずに効果音を鳴らす。
- 受け付けの状態をサーバーが正として持ち、クライアントの改変で迂回できないようにする。

**Non-Goals:**
- 効果音の設定をアカウントに紐づけて端末をまたいで同期すること。
- タブが裏にあるときに確実に鳴らすこと（ブラウザの制限に従う）。

## Decisions

### S1. 効果音は Web Audio API で合成する

`AudioContext` のオシレーターで、種類ごとに音程と長さの違う短い音（0.1〜0.3秒程度）を合成する。入室は柔らかい上昇の2音、コメントは短い1音、絵文字は高めの軽い1音、参加希望とその申し出（承認・招待）は気づきやすい2〜3音にする。

- 代替案：音声ファイル（mp3/ogg）を `static/` に置く。素材の権利確認とファイルの配信が増え、差し替えの要望もまだ無いので採らない。
- `AudioContext` はブラウザの自動再生の制限で `suspended` になる。入室ボタンや「タップして音声を聞く」など利用者の操作のあとに `resume()` を試み、`running` でなければ黙って飛ばす（SOUND-02）。LiveKit の音声の `<audio>` とは別の出力で、マイクの送信経路には一切つながない（SOUND-01）。

### S2. 鳴らす判断は画面側の1か所に集める

`src/lib/space/sounds.ts`（仮）に「種類を受けて、オン・オフと間引きを見て鳴らす」関数を置き、次の場所から呼ぶ。

| きっかけ | 呼ぶ場所 | 除くもの |
|---|---|---|
| 入室 | `SpaceConnection` の `ParticipantConnected` | 自分、`agent:captions`、接続時点ですでにいた人（接続完了前の分は数えない）、同じ identity が直近（30秒）に退室していた場合（PART-08 の再接続） |
| コメント・絵文字 | ミュートの除外を通ったあと（`Reactions`／ページのコメントの受け口） | 自分の DID、`mutedDids` |
| 参加希望 | ホストの `StageModel.refresh` 後に、リクエスト一覧に前回なかった DID が増えたとき | 初回の取得（入室時にすでにあった分） |
| 承認・招待 | `onControl` の `stage.offer` | なし（サーバーは承認・招待1回につき1通だけ送る） |

間引きは種類ごとに最後に鳴らした時刻を持ち、2秒以内なら飛ばす。botたんSpaceではこのモジュールを有効にしない。

- 代替案：サーバーから「音を鳴らせ」という通知を送る。届く内容は今の通知で足り、ミュートの除外は画面側にしか無いので採らない。

### S3. オン・オフは localStorage に置く

キー `nagi-space.sounds` に `off` のときだけ保存し、オンは削除する（`theme.ts` と同じ形）。読み書きは try/catch で囲み、失敗したらメモリ上の値だけで続ける。切り替えは Space 画面の見出し（タイトル・ホスト・状態の行）に、スピーカーのアイコンのトグルボタン（`aria-pressed`）として置く。botたんSpaceでは出さない。

### S4. 受け付けの状態は KV に置き、ホストだけが切り替える

- KV のキー `space:requests-closed:<id>` があれば「受け付けない」。無ければ受け付ける（初期値と既存の Space の扱いが一致し、移行が要らない）。`Stage.clear` の削除対象に加える（LIFE-07）。ホストの再接続では KV が残るので状態を保つ。
- `POST /s/<id>/stage` に `action: 'closeRequests' | 'openRequests'` を加え、ホストでなければ 403。`request` は受け付けない間 `{ ok: false, error: 'requestsClosed' }` で断る。botたんSpaceでは拒否する。
- 閉じるときは、リクエストのキーをすべて消し（申し出 `space:offer:*` は残す）、room の全員に `stage.changed` を送る。全員の画面が `GET /stage` を取り直し、`requestsOpen` を見て「発話をリクエスト」を無効にし、本人の `requested` も false になる。
- `GET /s/<id>/stage` の応答に `requestsOpen: boolean` を加える。

全員への `stage.changed` は、入室者の上限（LIFE-08 の100人）までの GET を一度に生むが、切り替えはホストの手動操作でまれにしか起きないので許容する。全員宛ての制御通知は `SpaceRooms.notify` の宛先を省いた形（room 全体）で送る。

- 代替案：受け付けの状態を `spaces` テーブルの列にする。開催中だけの一時的な状態で、リクエスト自体も KV にあるので、同じ場所に揃える。

### S5. 利用者が書いた内容は通知に載せない

全員宛ての `stage.changed` には種別だけを載せ、リクエストした人の名前などは含めない（初期 design D8 の制御通知の方針のまま）。

## 失敗時の扱い

- 切り替えの API が失敗したら、ホストの画面に今までの「操作できませんでした」（`stage.failed`）を出し、トグルは元の状態に戻す（応答待ちは LOOK-08 のスピナー）。
- 全員宛ての通知が一部に届かなくても、聴衆がリクエストを押せばサーバーが `requestsClosed` で断り、画面はその応答で状態を取り直す。
- 効果音が鳴らせないときは何もしない（SOUND-02）。

## 個人情報と保存

- 新たにサーバーに保存するのは、受け付けを止めた Space のキー1つだけで、利用者の情報は含まない。Space の終了で消す。
- 効果音のオン・オフは端末の localStorage だけに置き、サーバー・Nagi・外部サービスへ送らない。
- 外部サービスの費用：LiveKit のデータメッセージが切り替えごとに room の全員分増えるだけで、上限や費用への影響は無視できる。

## Risks / Trade-offs

- [スマートフォンで画面を消すと鳴らない] → ブラウザの制限で避けられない。非対象（proposal）として記録する。
- [100人規模で入室が続くと入室の音が頻繁に鳴る] → 2秒に1回の間引きとオン・オフで抑える。
- [`ParticipantConnected` が再接続でも発火する場合] → 30秒以内に退室した同じ identity は鳴らさない。

## Migration Plan

- データの移行は無い（キーが無い＝受け付ける）。デプロイ前から開催中の Space も受け付ける状態のまま続く。
- 戻すときは画面とサーバーを前の版に戻すだけでよい。残った `space:requests-closed:*` のキーは前の版では読まれず、Space の終了時にも消えないが、利用者に影響は無く、手で消せる。
