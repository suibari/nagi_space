# Spec Delta

## MODIFIED Requirements

### Requirement: LOOK-04 OGP

Nagi Space のページは、Nagi のサイト共通 OGP に合わせ、淡い水色からクリーム色に移る背景に、左側に大きな Nagi Space のシンボル、右側に文字を配した OGP 画像を返さなければならない（MUST）。パブリック Space の URL では、画像の右側に Space のタイトルを主見出しとして置き、その下にホストの表示名と開催状態を表示し、Space 固有の OGP タイトルを返さなければならない（MUST）。トップページ、botたん Space、存在しない Space の URL では、画像の右側に「Nagi Space」と「Nagi のみんなと、声でおしゃべり」を置いた共通 OGP を返さなければならない（MUST）。共通の画像とタイトルに Space 固有の情報を含めてはならない（MUST）。

#### Scenario: トップページの URL を共有する

- **WHEN** Nagi Space のトップページの OGP を取得する
- **THEN** 左側に吹き出しと音の波のシンボル、右側に「Nagi Space」と紹介コピーを置いた共通画像を返す

#### Scenario: パブリックSpaceのURLをNagiに投稿する

- **WHEN** 開催中のパブリック Space の URL を含む投稿のリンクカードが作られる
- **THEN** 左側にシンボル、右側に Space のタイトルと、その下にホストの表示名と「開催中」が入った画像が表示される

#### Scenario: 終了したパブリック Space の URL を共有する

- **WHEN** 終了したパブリック Space の OGP を取得する
- **THEN** 開催状態に「終了」を表示する

#### Scenario: 長いタイトルのパブリック Space を共有する

- **WHEN** パブリック Space のタイトルが画像右側の見出し領域に収まらない
- **THEN** タイトルの末尾を省略して、シンボル、ホスト表示名、開催状態の表示領域を確保する

#### Scenario: botたんSpaceのURLを共有する

- **WHEN** botたん Space の URL の OGP を取得する
- **THEN** タイトルやホストを含まない共通の画像とタイトルを返す

#### Scenario: 存在しない Space の URL を共有する

- **WHEN** 存在しない Space の URL の OGP を取得する
- **THEN** Space 固有の情報を含まない共通の画像とタイトルを返す
