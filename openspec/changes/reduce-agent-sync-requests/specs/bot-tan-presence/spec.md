## MODIFIED Requirements

### Requirement: BOT-06 convoの障害

convoに接続できないか、会話中に接続が切れたときは、botたんを退出扱いにしてホストに知らせなければならない（MUST）。パブリックSpaceでは、人間どうしの音声と字幕は止めてはならない（MUST）。botたんSpaceでは、botたんが退出している間は字幕も止まり、ホストに「もう一度呼ぶ」操作を示す（MUST）。convoやbotたんの中継に届かない間は、招待の操作を「botたんは今お休み中」と表示して使えなくし、botたんSpaceも作らない（MUST）。空きが無いとき（BOT-02）の「いっぱい」とは表示を分ける。届くようになったら、招待の操作を再び使えるようにする。botたんの中継（space-agent）からの知らせが途絶えたら、90秒以内に「お休み中」として扱わなければならない（MUST）。

#### Scenario: 会話中にconvoが止まる

- **WHEN** パブリックSpaceでbotたんの参加中にconvoへの接続が切れる
- **THEN** botたんが退出したと表示し、ホストに再招待の操作を示し、人間の会話と字幕は続く

#### Scenario: botたんSpaceでconvoが止まる

- **WHEN** botたんSpaceでbotたんの参加中にconvoへの接続が切れる
- **THEN** botたんが退出したと表示し、字幕は止まり、ホストに「もう一度呼ぶ」操作を示す。呼び直すとbotたんと字幕が戻る

#### Scenario: convoに届かない間に招待しようとする

- **WHEN** convoかbotたんの中継が止まっている間に、ホストがbotたんの招待の操作を見る
- **THEN** 招待の操作は使えず、「いっぱい」ではなく「botたんは今お休み中」と表示される

#### Scenario: convoに届かない間にbotたんSpaceを作成する

- **WHEN** convoかbotたんの中継が止まっている間に、botたんSpaceを作成しようとする
- **THEN** Spaceを作成せず、「botたんは今お休み中」と表示する

#### Scenario: botたんの中継が止まる

- **WHEN** space-agent が止まり、Nagi Space に知らせが届かなくなる
- **THEN** 遅くとも90秒後には、招待の操作とbotたんSpaceの作成が「botたんは今お休み中」になる
