# Proposal

## Why

現在の Nagi Space の OGP は、小さなアイコンを左上に置く構成で、Nagi のサイト共通 OGP と並べたときに姉妹サービスと伝わりにくい。Nagi のサイト共通 OGP の構図と色調を取り入れ、共有先で Nagi Space と分かる画像にする。

共有先がリンクカードを取得すると、URL に対応する内容が共通の構図で表示される。

| 要件ID | 機能 |
| --- | --- |
| LOOK-04 | 共通 OGP とパブリック Space の共有画像 |

## What Changes

- 共通 OGP とパブリック Space の OGP に、淡い水色からクリーム色に移る背景と、左に大きなシンボル、右に文字を置く構図を採用する。
- 共通 OGP の右側にはサービス名と既存のコピーを置く。パブリック Space の右側は Space のタイトルを主役にし、その下にホストの表示名と開催状態を置く。
- 対象範囲は OGP 画像の見た目。ページ本体、OGP の URL とメタデータ、Space 固有情報の公開条件は現行の仕様を維持する。

## Capabilities

### New Capabilities

### Modified Capabilities

- `space-appearance` の LOOK-04 に、Nagi のサイト共通 OGP に合わせる構図と、共通画像およびパブリック Space 画像の情報配置を定める。

## Impact

- Nagi Space の OGP 画像生成器 `src/lib/server/og.ts` と関連する検証が対象。
- `nagi_client` の `static/nagi_ogp.jpg` はデザインの参照元。Nagi Web クライアント、Nagi AppView、bot-tan-convo への変更は発生しない。
