# Proposal

## Why

パブリック Space を開始時に Nagi へシェアすると、リンクカードの投稿レコードに画像が入らず、Space 固有の OGP 画像がカードに表示されない。

## What Changes

- 初回の自動シェアと失敗後の再試行で、Space 固有の OGP 画像をリンクカードに添付する。
- 画像の生成や添付に失敗した場合は、既存のシェア失敗時の手順で再試行できるようにする。

## Capabilities

### New Capabilities

### Modified Capabilities

- `space-lifecycle` の LIFE-04 に、LOOK-04 が定める画像付きカードを自動シェアでも作ることを明記する。

## Impact

Nagi Space のシェア処理に、既存の OAuth 認可を使ったホストの PDS への画像アップロードが加わる。Nagi Web クライアントと AppView の既存のリンクカード形式を使う。対象は今回の更新以降に作る投稿。
