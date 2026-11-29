# Tasks

## 1. 表情（design.md D1・D2）

- [x] 1.1 `idlePlanner.ts` で、ふだんの表情を一定の微笑みにし、返事の動きのカテゴリを受けたらその表情に寄せ、話し終えて動きも終わったら戻す（完了の確認：vitest で、待機中の表情が一定、happy・surprised・thinking でそれぞれの表情に寄り、話している間は保ち、終わると微笑みに戻り、知らないカテゴリは neutral になることが通る）
- [ ] 1.2 `avatar.ts` で、返事の動きのカテゴリを planner に渡し、`sad`・`surprised` も表情に反映する（完了の確認：`npm run check` と e2e の avatar が通る）
  - 2026-11-29 実装し `npm run check` は通った。e2e（LiveKit と偽の convo が要る）はまだ流していない。

## 2. 動きの本数（design.md D3）

- [x] 2.1 `MOTIONS_PER_CATEGORY` と `build-bot-assets.mjs` の本数を30にする（完了の確認：vitest の assets が通る）
- [ ] 2.2 【利用者】`node scripts/build-bot-assets.mjs` で置き場を作り直し、R2 に置き直す

## 3. 確認

- [ ] 3.1 自宅の Nagi Space で、返事に合わせて表情が変わり、話し終えると微笑みに戻ることを見て、利用者が了承する
