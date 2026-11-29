# Tasks

## 1. 仕様

- [x] 1.1 差分仕様を `npx --yes @fission-ai/openspec@1.17.0 validate add-operator-usage-dashboard --strict --no-interactive` で検証し、エラーが無いことを確かめる。

## 2. 保存先（自宅DB）

- [x] 2.1 `db/migrations/0003_bot_usage_hourly.sql` に、表 `nagi_space.bot_usage_hourly` と関数 `bot_usage_sample`・`bot_usage_reject`・`bot_usage_list`（90日より古い行の確率的な掃除と、読み出し時の除外を含む）を加え、実行権限を `nagi_space_api` だけに与える（design D3）。`docker compose -f compose.dev.yml up -d` で作り直したローカルDBに当たることを確かめる。
- [x] 2.2 集計の読み書きの口（PostgREST 版。単体テストでは差し替える）を `src/lib/server/` に加え、`runtime.ts` から使えるようにする。PostgREST 版は `npm run test:integration` で、1時間に足した回数・最大・90日より古い行が返らないことを確かめる。

## 3. 集計の記録

- [x] 3.1 `/agent/sync` で、`recordAgentReport` と並行に使用数（`max − free`、0未満は0）と上限を記録し、記録に失敗しても同期の応答が変わらないようにする（OPS-03）。失敗時も応答が200で jobs が返ることを単体テストで確かめる。
- [x] 3.2 `/spaces/new`（botたんSpace の作成）と `/s/[id]/bot`（招待）で「いっぱい」で断ったときに、それぞれの回数を1足す。お休み中（resting）で断ったときは数えないこと、記録の失敗で 409 の応答が変わらないことを単体テストで確かめる（OPS-03・design D4）。

## 4. 運営者の判定

- [x] 4.1 `src/env.ts` と `runtime.ts` に `OPERATOR_DIDS`（DID のカンマ区切り。空なら誰にも見せない）を加え、`.env.example` に説明を書く（design D2）。運営者・非運営者・未ログイン・未設定の4通りを単体テストで確かめる。

## 5. 利用状況のページ

- [x] 5.1 Space の開催情報から、過去30日の1時間ごと（日本時間）の開催数と同時開催数をパブリック・botたんSpace に分けて求める関数を加える（OPS-05・design D5）。spec のシナリオ（20時台に2つ重なる・開催中の Space・索引のキーを除く）を単体テストで確かめる。
- [x] 5.2 botたんの集計を期間（24時間・7日・30日・90日）で読み、1時間ごとの最大・平均・上限に達していた分・お休み中の分・断った回数と、時間帯（0〜23時）ごとの平均を求める関数を加える（OPS-04・design D3）。前半1・後半3のシナリオと「記録なし」の区別を単体テストで確かめる。
- [x] 5.3 `src/routes/ops/+page.server.ts` を加え、運営者でなければ 404、`X-Robots-Tag: noindex` と `Cache-Control: no-store` を付け、いまの使用数（OPS-02）・推移・Space の開催数を返す。期間は `?range=` で受け、不正な値は7日にする。404 と見出しの有無を単体テストか e2e で確かめる。
- [x] 5.4 `src/routes/ops/+page.svelte` に、いまの使用数（「上限M中N」と状態）、推移の SVG グラフ（最大の棒・平均の線・上限の線・「記録なし」の網掛け）、時間帯ごとのグラフ、招待を断った回数は少なく出ることの注記、Space の開催数・同時開催数のグラフを置く。文言は `messages.ts`（日本語・英語）に置き、ページを開いている間は30秒ごとに読み直す（design D6）。`npm run test:unit -- --run` の `hardcoded.test.ts` が通ること、`ui-check` で明暗両方のテーマと幅360pxで表示が崩れないことを確かめる。

## 6. 追加プライバシーポリシー

- [x] 6.1 `src/lib/legal/privacy.ts` の日本語・英語の「保存する情報と期間」に botたんの利用状況の集計（90日）を加え、「Space が終わったあとに残るのは…」の文を改め、最終更新日を改める（LEGAL-02・LEGAL-03・design D7）。`docs.test.ts` が通ることを確かめる。

## 7. 仕上げ

- [x] 7.1 `notes/release-runbook.md` に、本番DBへ `0003` を当てる手順と `OPERATOR_DIDS` の設定を加える。
- [x] 7.2 `npm run check`・`npm run lint`・`npm run test:unit -- --run`・OpenSpec の検証（`validate --all --strict --no-interactive`）を通す。

## Workflow follow-up

- 本番の自宅DB（ssh 192.168.1.200）に `0003` を当て、Vercel に `OPERATOR_DIDS` を設定してからデプロイする。
- デプロイ後に `/ops` を運営者で開いて表示を確かめ、非運営者で 404 になることを確かめる。
- 主仕様（space-operations・space-lifecycle・space-legal）への反映とアーカイブ。
