# Tasks

## 1. 文面

- [x] 1.1 `src/lib/legal/privacy.ts` の「4. 外部への送信」を日本語・英語とも改める（LEGAL-02・design D1・D2）。`docs.test.ts` で、Vercel が残っていないことと、Cloudflare・運営者のサーバーが挙がっていることを確かめる。
- [x] 1.2 最終更新日をページごとに分け、追加プライバシーポリシーだけを改める（LEGAL-03・design D4）。

## 2. 確認

- [x] 2.1 `npm run check`・`npm run lint`・`npm run test:unit -- --run`・OpenSpec の検証（`validate --all --strict --no-interactive`）を通す。
- [ ] 2.2 オーナーが文面を承認する（マージ前）。
- [ ] 2.3 `PRIVACY_LAST_UPDATED` を、実際に切り替える日に合わせる。

## Workflow follow-up

- 切り替えの後に、本番の `/privacy` で新しい文面と最終更新日を確かめる。
- `add-operator-usage-dashboard` を先に、この change を後にアーカイブする（design「アーカイブの順番」）。
