# Proposal

## Why

Nagi Space のアプリを Vercel から運営者の自宅のサーバーへ移し、Cloudflare Tunnel で公開する（オーナー承認済み）。追加プライバシーポリシー（LEGAL-02）は、配信とサーバーの処理の送信先を Vercel と書いているので、切り替えると事実と合わなくなる。

## What Changes

対象分野は、追加プライバシーポリシーの「4. 外部への送信」。利用者から見える変化は次の文面だけである。

- 送信先の表から Vercel を外す。
- 「Cloudflare」の目的に Nagi Space の配信（通信の中継）を加える。送る情報を、IP アドレス・アクセスの記録・サーバーとやり取りする内容（声を除く）に改める。
- 「運営者の管理するサーバー（日本）」の目的に配信とサーバーの処理を加える。送る情報に、アクセスの情報と、コメント・絵文字を加える。
- 日本語と英語の両方を改め、追加プライバシーポリシーの最終更新日だけを公開日に合わせる（LEGAL-03）。追加条項の日付は変えない。

非対象：URL・機能・保存する情報と期間の変更、利用者へのお知らせ。

## Capabilities

### New Capabilities

- なし

### Modified Capabilities

- `space-legal`：LEGAL-02 の「外部への送信先と目的」から Vercel を外し、Cloudflare と運営者の自宅のサーバーの役割を改める。

## Impact

- 変更：`src/lib/legal/privacy.ts`、`src/lib/legal/meta.ts`、最終更新日の表示（`LegalPage.svelte`）。
- 移行の仕組みと手順は `ops/deploy/` にある。
- 外部リポジトリ（nagi_client・AppView・convo）は変えない。

## 未決事項

- 文面の最終承認（マージ前にオーナーが行う）。
