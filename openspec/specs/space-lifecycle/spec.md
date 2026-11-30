# space-lifecycle Specification

## Purpose
Spaceの作成から終了までの流れを定める。パブリックSpaceとbotたんSpaceの種別、開催中の一覧、開始時のNagiへのシェア、終了時に何も残さないことを扱う。

## Requirements

### Requirement: LIFE-01 Spaceの作成

ログイン済みのNagiユーザーは、種別（パブリックSpace・botたんSpace）を指定してSpaceを作成し、すぐ開始できなければならない（MUST）。作成した利用者がホストになる。1人が同時に開催できるSpaceは1つまでとする（MUST）。パブリックSpaceはタイトルが必須で、空白だけのタイトルは受け付けない。botたんSpaceはタイトルを入れず、決まった名前（「botたんとおしゃべり」、英語の表示では「Chat with bot-tan」）で表示する（MUST）。

#### Scenario: パブリックSpaceを作成する

- **WHEN** 利用者がタイトルを入力し、種別にパブリックSpaceを選んで開始する
- **THEN** Spaceが開催中になり、利用者がホストのスピーカーとして入室する

#### Scenario: botたんSpaceを作成する

- **WHEN** 利用者が種別にbotたんSpaceを選ぶ
- **THEN** タイトルの入力欄は表示されず、そのまま開始でき、画面の見出しには「botたんとおしゃべり」と表示される

#### Scenario: 開催中にもう1つ作成しようとする

- **WHEN** すでにSpaceを開催中のホストが別のSpaceを作成しようとする
- **THEN** 作成せず、開催中のSpaceへ戻る操作を案内する

### Requirement: LIFE-02 botたんSpaceは完全に非公開

botたんSpaceは、ホストとbotたんだけが参加できなければならない（MUST）。開催中の一覧に出さず、他の利用者はURLを知っていても入室できず、存在も分からないようにする（MUST）。Nagiへのシェアの操作も出さない。開始時にbotたんを自動で招待し、convoに空きが無ければ作成しない。

#### Scenario: 他の利用者がbotたんSpaceのURLを開く

- **WHEN** ホスト以外のログイン済み利用者がbotたんSpaceのURLを開く
- **THEN** 存在しないSpaceと同じ表示を返す

#### Scenario: botたんに空きが無いときに作成する

- **WHEN** convoのセッションに空きが無いときにbotたんSpaceを作成しようとする
- **THEN** Spaceを作成せず、「botたんは今いっぱい」と表示する

### Requirement: LIFE-03 開催中のSpaceの一覧

開催中のパブリックSpaceを一覧で表示しなければならない（MUST）。各Spaceにタイトル、ホストの表示名とアイコン、スピーカーの人数、入室者の人数、botたんが参加中かを表示する。終了したSpaceは一覧から消す。

#### Scenario: 一覧を開く

- **WHEN** ログイン済みの利用者がトップ画面を開く
- **THEN** 開催中のパブリックSpaceを一覧で表示し、botたんSpaceは含めない

#### Scenario: 一覧を見ている間にSpaceが終わる

- **WHEN** 一覧を表示している間にSpaceが終了する
- **THEN** そのSpaceを一覧から消し、選んでも入室させない

### Requirement: LIFE-04 開始時のNagiへのシェア

パブリックSpaceの開始画面で、ホストはNagiへシェアするかを選べなければならない（MUST）。シェアを選んだ場合、本文を編集できる投稿を、SpaceのURLのリンクカード付きでホストのPDSにNagiの通常投稿として作成する。初回のシェアと再試行で、リンクカードにSpace固有のOGP画像（LOOK-04）を添付しなければならない（MUST）。既定ではシェアしない。投稿に失敗してもSpaceの開始は止めず、失敗を表示して再試行できるようにする（MUST）。

#### Scenario: シェアを選んで開始する

- **WHEN** ホストがシェアを選び、本文を編集して開始する
- **THEN** Spaceを開始し、編集した本文とSpace固有の画像付きリンクカードを含む投稿をNagiに作成する

#### Scenario: シェアの投稿に失敗する

- **WHEN** 画像の生成・アップロードまたはPDSへの投稿が失敗する
- **THEN** Spaceは開催中のままにし、投稿に失敗したことと再試行の操作を表示する

#### Scenario: 失敗したシェアを再試行する

- **WHEN** ホストが開催中にシェアを再試行し、画像の生成・アップロードと投稿が成功する
- **THEN** Space固有の画像付きリンクカードを含む投稿をNagiに作成する

### Requirement: LIFE-05 ホストによる終了

ホストはいつでもSpaceを終了できなければならない（MUST）。終了すると、全員の音声接続を切り、botたんを退出させ、入室者に「Spaceは終了しました」と表示する。

#### Scenario: ホストが終了する

- **WHEN** ホストが終了を選ぶ
- **THEN** 全員の音声が止まり、入室者の画面に終了の表示が出て、一覧から消える

### Requirement: LIFE-06 ホストの切断と退室

ホストが自分で退室したら、Spaceをすぐ終了しなければならない（MUST）。ホストの通信が切断したときは3分間戻るのを待ち、その間は他の参加者に「ホストの再接続を待っています」と表示する。待っている間も、スピーカーは話し続けられる。3分以内に戻らなければSpaceを終了する（MUST）。待ち時間は設定値とする。

#### Scenario: ホストが自分で退室する

- **WHEN** ホストが退室を選ぶ
- **THEN** Spaceがすぐ終了する

#### Scenario: ホストが切断して戻る

- **WHEN** ホストの通信が切れ、2分後に再接続する
- **THEN** Spaceは続き、ホストはホストのまま戻る

#### Scenario: ホストが戻らない

- **WHEN** ホストが切断したまま3分たつ
- **THEN** Spaceを終了し、入室者に終了を表示する

### Requirement: LIFE-07 終了後に何も残さない

録音・字幕・リアクション・参加者の一覧は、Spaceの終了とともに破棄し、保存してはならない（MUST）。保存してよいのは、開催情報（ID・種別・ホスト・タイトル・開始と終了の時刻）と、退室させた利用者の再入室禁止の記録だけとする。botたんの記憶にも残さない（BOT-07）。終了したSpaceのURLには「このSpaceは終了しました」とだけ表示する。

#### Scenario: 終了したSpaceのURLを開く

- **WHEN** 利用者が終了したSpaceのURLを開く
- **THEN** 終了したことだけを表示し、字幕や参加者は表示しない

### Requirement: LIFE-08 人数の上限

1つのSpaceのスピーカーはホストを含めて13人まで、入室者はホスト・スピーカー・聴衆を合わせて100人までとしなければならない（MUST）。botたんは数えない。上限に達したら、新たな入室やスピーカーの承認を断って理由を表示する。上限は設定値とする。

#### Scenario: 入室者の上限に達している

- **WHEN** 入室者が100人のSpaceへ入室しようとする
- **THEN** 入室させず、満員であることを表示する

#### Scenario: スピーカーの上限に達している

- **WHEN** スピーカーが13人のSpaceで、ホストが聴衆の発話リクエストを承認しようとする
- **THEN** 承認できず、スピーカーが上限に達していることをホストに表示する

### Requirement: LIFE-09 開催時間の上限

Spaceは開始から4時間で自動的に終了しなければならない（MUST）。終了時は、時間の上限で終わったことを入室者に表示する。上限は設定値とする。

#### Scenario: 4時間たつ

- **WHEN** Spaceの開始から4時間たつ
- **THEN** Spaceが終了し、時間の上限で終わったことが表示される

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
