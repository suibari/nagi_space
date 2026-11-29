# Tasks

## 1. 下調べ

- [x] 1.1 本番の biorhythm_server で `seasonal_works_v1` が埋まっているか（件数・種類ごとの件数・`fetchedAt`・`hookJa` の有無）を、利用者の了承を得て読むだけで確かめる（完了の確認：結果を design.md の Context に書き足す。空なら利用者と進め方を決め直す）
  - 2026-11-28 本番（`ssh 192.168.1.200`、読むだけ）で確かめた。一覧は1件だけ（anime「機動戦士ガンダムSEED FREEDOM」、11/15 作成）。作り直しは 11/26〜28 に毎日失敗している。進め方を利用者と決め直す（proposal「未決事項」）。

## 2. biorhythm_server の変更【外部：bsky-affirmative-bot】（design.md D1）

- [x] 2.1 bsky-affirmative-bot の作業用ブランチで、Bot Memory API に `GET /bot/seasonal-works` を足す。`loadState()` だけを使い、`{ season, fetchedAt, works: [{ kind, title, hookJa }] }` を返す。一覧が無ければ `works: []`（完了の確認：biorhythm_server のテストで、秘密鍵が無いと 401、一覧があれば種類・題名・短い事実だけが返り `lastUsedAt` を含まないこと、一覧が無ければ空、呼んでも Gemini を呼ばないことが通る）

## 3. convo の変更【外部：bot-tan-convo】（design.md D2〜D5）

- [x] 3.1 一覧を読んで1時間持っておく処理を作る（`Presence` と同じ作り。読めなければ前の値、最初から読めなければ空）（完了の確認：convo の pytest で、読めたら持ち、401・届かないときは前の値を使い、最初から読めなければ空になることが通る）
- [x] 3.2 作品の好みを聞く言い方を見つけて種類を決める処理と、聞かれた種類の作品を最後の発言に添える処理を作る。好きなキャラの質問（`asks_favorite`）を先に判定する。使い方に `seasonal_works` を足し、真のときだけ働かせる（完了の確認：convo の pytest で、「好きなアニメある？」は anime、「最近ハマってるゲームは？」は game、「好きな色は？」「好きな食べ物は？」は当たらないこと、「〜のキャラで誰が好き」はこちらでなく調べものに回ること、一覧が空・種類が無いときの添え書き、`seasonal_works` が偽の使い方では添えないことが通る）
- [x] 3.3 評価のケースに偽の一覧（`works`）を書けるようにし、`favorite-anime` に一覧を添え、ゲーム・一覧に無い種類・一覧が空・当たってはいけない発言のケースを足す。今のまま流して基準を取る（完了の確認：convo の pytest で偽の一覧が使われること、基準の報告が `reports/` にあること）
- [x] 3.4 `space`・`space_bot` に `seasonal_works = true` を設定し、全ケースを10回ずつ流して基準と比べる。直すときは1回に1つずつ、切り分けは24回以上で決め、前後の割合をコミットメッセージに書く（完了の確認：`--compare` の表で、BOT-17 のケースが基準より上がり、壊したくないケースと add-bot-tan-fact-lookup のケースが下がっていない）
  - add-bot-tan-fact-lookup で残すと決めた voice.txt の名前の無い例（「敵の幹部のほうが気になっちゃうな、あの余裕がずるい」）について、この change のあとで、例を消した版と残した版を比べる。作品の質問は一覧から答えるようになるので、例の影響が変わりうる（2026-11-28 利用者の要望）。
  - 2026-11-29 convo の `a6a3901`（有効に）・`bcb613d`（名前の無い例を消す）。好きなアニメ 0/10→10/10、ゲーム 0/10→10/10、favorite-anime 0/10→10/10。名前の無い例は、Gemma 4 26B-A4B では消しても名前を作らず（自分専用アプリの好きなキャラ 8/10→10/10）、消した（design.md「評価」）。

## 4. 結合確認

- [x] 4.1 biorhythm_server と convo を配備したあと、自宅の Nagi Space で好きなアニメ・ゲーム・小説を聞き、一覧の作品の名前で答えること、一覧に無い種類では名前を作らないことを確かめる（完了の確認：結果を design.md に書き足し、利用者が体験を了承する）
  - 2026-11-29 bot-tan-core の PR #209 をマージ（自動デプロイ）、convo を反映して利用者が了承。最初は convo の起動がデプロイより先で一覧の口が 404 になり、1 時間空のままだったため、読めなければ 1 分後に読み直すよう直した（convo の `9294550`。design.md「自宅での確認」）。

## Workflow follow-up

- biorhythm_server と convo の変更をマージ・配備したあと、この change をアーカイブして `openspec/specs/bot-tan-presence/spec.md` に BOT-17 を移す。add-bot-tan-fact-lookup のアーカイブ（BOT-13〜16）より後にする。
