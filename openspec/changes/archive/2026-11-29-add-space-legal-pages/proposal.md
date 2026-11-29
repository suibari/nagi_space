# Proposal

## Why

Nagi Space には利用規約もプライバシーポリシーもまだ無い。Nagi 本体（nagi_client の `/terms`・`/privacy`）は Nagi Space に触れていない。そのため、音声を LiveKit Cloud と自宅の bot-tan-convo に送ることも、何を保存して何を保存しないかも、利用者に示せていない。公開前に、最低限の規約とポリシーを用意する。

## What Changes

- Nagi Space に「Nagi Space 追加条項」（`/terms`）と「Nagi Space 追加プライバシーポリシー」（`/privacy`）のページを新しく作る。どちらも日本語と英語で表示する。
- 両ページの冒頭で、Nagi の利用規約・プライバシーポリシーが Nagi Space にもそのまま適用されることを示し、Nagi 本体のページへリンクする。そのうえで Nagi Space 固有の事項だけを書く（2026-11-29 利用者と決定：案A）。
- 追加条項には、音声の場での禁止事項（無断の録音・再配信など）、パブリックSpaceの公開範囲、字幕と botたんの返事の正確さを保証しないこと、サービスが止まることがある事情を書く。
- 追加ポリシーには、保存する情報と期間、保存しない情報（音声・字幕・コメント）、端末に保存する情報、外部への送信先（LiveKit Cloud・Vercel・自宅のサーバー・Nagi・検索サービス）、botたんの AI の処理場所を書く。
- 未ログインのトップの説明、ログイン画面、ヘルプのモーダルから両ページへリンクする。ログインの操作の近くに、規約とポリシーに同意したうえで使うことを示す一文を置く。

## Capabilities

### New Capabilities

- `space-legal`：Nagi Space の追加条項・追加プライバシーポリシーの掲示、Nagi 本体の規約との関係、ページへの導線と同意の示し方。

### Modified Capabilities

（なし。トップ・ログイン画面・ヘルプへのリンクは `space-legal` の要件として定め、LAND-01・HELP-01 の本文は変えない）

## 非対象

- Nagi 本体の利用規約・プライバシーポリシーの改訂（nagi_client）。Nagi Space 側から参照するだけにする。
- 同意の記録（いつ誰が同意したかの保存）。保存するデータを増やさない（LIFE-07）。
- 特定商取引法の表記など、有償提供を前提とする掲示。Nagi Space は無償で提供する。
- 法的な助言としての正しさの保証。本 change の本文は運営者が公開前に読んで確定させる。

## 影響する外部リポジトリ

- nagi_client：変更しない。`https://nagi.suibari.com/terms`・`/privacy` へリンクするので、そのURLが変わるとリンクが切れる。
- bot-tan-convo：変更しない。ただし「botたんの言語モデル・音声認識・音声合成は運営者のマシンで動き、外部の AI サービスに音声や発話を送らない」と書くため、その事実を convo の設定で確かめるタスクを置く。

## 決定事項（2026-11-29 利用者と決定）

1. **同意の示し方**：ログイン画面とトップの「Nagiのアカウントではじめる」の近くに「はじめると、Nagi と Nagi Space の利用規約・プライバシーポリシーに同意したものとみなします」と表示する。チェックボックスは置かず、同意の記録も保存しない。
2. **連絡先**：Nagi と同じ `contact@suibari.com`・`https://suibari.com`。
3. **施行日**：公開する日を最終更新日として載せる。

## Impact

- 新しいルート：`src/routes/terms/`、`src/routes/privacy/`（日本語・英語の本文）。
- 変更：`src/lib/landing/Landing.svelte`、`src/routes/login/+page.svelte`、ヘルプのモーダル、`src/lib/i18n/messages.ts`。
- 両ページはログインしていなくても開け、OGP は既定のものを使う。
- データの保存・外部への送信は増えない。
