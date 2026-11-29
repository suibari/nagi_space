## 1. space-agent

- [x] 1.1 `ListRooms` を呼ぶ小さなクライアント（標準ライブラリで JWT を作る）と、`LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` / `IDLE_SYNC_INTERVAL_S` の設定を足す（design D1）
- [x] 1.2 同期のループを、D1 の条件に当てはまるときだけ同期するように変え、前回の成功からの秒数を `elapsedS` として送る（D3）。条件ごとの単体テストを足す
- [x] 1.3 README の space-agent の節に、新しい変数と動きを書く

## 2. Nagi Space

- [x] 2.1 `AGENT_STALE_SECONDS` を90にし、`parseAgentReport` で `elapsedS` を読み、重みを集計に渡す（D2・D3）。単体テストを足す
- [x] 2.2 `db/migrations/0004_bot_usage_weight.sql` で `bot_usage_sample` に重みの引数（既定1）を足す
- [x] 2.3 nagi-space-initial design D5 の「数秒ごと」「期限15秒」に関係するコードのコメントを直す

## 3. 確認

- [x] 3.1 `npm run check`・単体テスト・space-agent のテストを通す
