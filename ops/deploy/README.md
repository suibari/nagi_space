# 自宅サーバー（Zorin）での運用と Vercel からの移行

Nagi Space のアプリを Zorin（suibari-zorin）の systemd のユーザーユニットとして動かし、Cloudflare Tunnel の `https://nagi-space.suibari.com` で公開します。形は nagi_client の `nagi-og` に倣っています。

```text
ブラウザ・LiveKit Cloud の Webhook・PDS（OAuth の client metadata の取得）・space-agent
  → https://nagi-space.suibari.com（Cloudflare のプロキシ）
  → cloudflared（Zorin、/etc/cloudflared/config.yml）
  → 127.0.0.1:8795（nagi-space.service、adapter-node の成果物）
  → 自宅DB（https://db.suibari.com、Cloudflare Access のサービストークン）ほか
```

声は LiveKit Cloud とブラウザの間を直接流れるので、トンネルは通りません。

| ファイル                             | 置き場所・役割                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `nagi-space.service`                 | `~/.config/systemd/user/`。アプリ本体                                        |
| `nagi-space-update.service`/`.timer` | `~/.config/systemd/user/`。15分ごとに main を見て、CI に通っていれば作り直す |
| `env.example`                        | `~/.config/nagi-space/env`（`chmod 600`）のひな形                            |
| `build.env`                          | ビルドのときだけ使うダミーの値。本番の値は書かない                           |
| `update.sh`                          | チェックアウト（`~/services/nagi-space`）から直接動かす更新スクリプト        |

`update.sh` は `~/services/nagi-space-releases/<コミット>` に版ごとのフォルダを作り、ビルドが済んでから `current` を切り替えて再起動します。起動を確かめられなければ前の版に戻し、その版は自動更新では試し直しません。版は新しい順に3つ残します（1つ約400MB）。

依存のインストールスクリプトは動かさず（`npm ci --ignore-scripts`）、ビルドには本番の秘密の代わりに `build.env` のダミーの値を渡します。`src/env.ts` に省略できない変数を加えたら、`build.env` にも加えます（忘れると CI のビルドが失敗します）。インストールスクリプトが要る依存を入れるときは、`update.sh` と `.github/workflows/ci.yml` でその依存だけ `npm rebuild <名前>` を足します。

ただし、ビルドも本番と同じ利用者で動くので、main に悪意のあるコードが入れば `~/.config/nagi-space/env` を直接読めます。これを防ぐのは main のブランチ保護と専用の利用者で、このリポジトリの変更だけでは防げません。

## 環境変数

秘密の値は `~/.config/nagi-space/env` だけに書き、チャット・Issue・PR には出しません。

「Vercel から読めるか」は、2026-12-27 に確かめた変数の種別です。`sensitive` は Vercel の画面・CLI のどちらからも読み戻せません。`encrypted` はプロジェクトの Settings → Environment Variables で読めます。

「控え」は、手元の `~/work/nagi_space/.env.production.local`（2026-11-29 作成、git の対象外）です。

### 必須

| 変数                         | 秘密 | Vercel から読めるか | 入手先                                                              |
| ---------------------------- | ---- | ------------------- | ------------------------------------------------------------------- |
| `PUBLIC_ORIGIN`              |      | 読める              | 固定値 `https://nagi-space.suibari.com`                             |
| `SESSION_SECRET`             | ○    | 読めない            | 控え。無ければ[再発行](#session_secret)                             |
| `OAUTH_PRIVATE_KEY_JWK`      | ○    | 読めない            | 控え（JSON の修復が要る）。無ければ[再発行](#oauth_private_key_jwk) |
| `AGENT_SECRET`               | ○    | 読めない            | 控え、または `~/.config/nagi-space-agent.env`（同じ値）             |
| `LIVEKIT_URL`                |      | 読める              | 控え、または LiveKit Cloud の Settings                              |
| `LIVEKIT_API_KEY`            | ○    | 読めない            | 控え、または `~/.config/nagi-space-agent.env`（同じ値）             |
| `LIVEKIT_API_SECRET`         | ○    | 読めない            | 同上                                                                |
| `DB_URL`                     |      | 読める              | 固定値 `https://db.suibari.com`                                     |
| `CF_ACCESS_CLIENT_ID_DB`     | ○    | 読める              | 控え、または Vercel                                                 |
| `CF_ACCESS_CLIENT_SECRET_DB` | ○    | 読めない            | 控え。無ければ[再発行](#cloudflare-access-のサービストークン)       |

### 機能に応じて

| 変数                      | 秘密 | Vercel から読めるか | 入手先・無いときの動き                                                                            |
| ------------------------- | ---- | ------------------- | ------------------------------------------------------------------------------------------------- |
| `R2_ACCOUNT_ID`           |      | 読める              | Vercel、または Cloudflare のアカウントID。`R2_*` がそろわないと botたんは3Dではなくアイコンになる |
| `R2_BUCKET`               |      | 読める              | 固定値 `room-bot-tan`                                                                             |
| `R2_ACCESS_KEY_ID`        | ○    | 読めない            | **控えに無い。**[再発行](#r2-の読み取り用の鍵)                                                    |
| `R2_SECRET_ACCESS_KEY`    | ○    | 読めない            | **控えに無い。**[再発行](#r2-の読み取り用の鍵)                                                    |
| `OPERATOR_DIDS`           |      | 読める              | Vercel（控えに無い）。空だと `/ops` をだれも見られない                                            |
| `SPACE_CREATOR_ALLOWLIST` |      | 読める              | Vercel（控えに無い）。**今の値をそのまま写す。**空ならだれでも Space を作れる                     |

次は Vercel に設定が無く、既定のまま使っています。移行でも書きません：`POSTGREST_JWT`、`R2_PREFIX`、`BOT_ASSETS_BASE_URL`、`BOT_ASSETS_DIR`、`DB_SCHEMA`、`NAGI_APPVIEW_URL`、`SPACE_MAX_SPEAKERS`、`SPACE_MAX_ENTRANTS`、`SPACE_MAX_DURATION_SECONDS`、`SPACE_HOST_GRACE_SECONDS`（意味は `src/env.ts`）。

adapter-node の設定（`HOST`・`PORT`・`ORIGIN`・`KEEP_ALIVE_TIMEOUT` など）は秘密ではないので、`nagi-space.service` に書いてあります。

### 控えから env を作る

控えの `OAUTH_PRIVATE_KEY_JWK` は項目の間のカンマが抜けていて、そのままでは JSON として読めません（値はそろっていて、組み直せば有効な鍵になることを確かめ済み）。次のコマンドは、鍵を組み直しながら控えの値を写します。秘密の値は画面に出しません。

```sh
mkdir -p ~/.config/nagi-space && chmod 700 ~/.config/nagi-space
node ~/services/nagi-space/ops/deploy/env-from-backup.mjs ~/work/nagi_space/.env.production.local ~/.config/nagi-space/env
```

控えには本番の秘密が入っているので、先に本人だけが読めるようにします。移行を終えたら消します（[手順 8](#8-自動更新と片付け)）。

```sh
chmod 600 ~/work/nagi_space/.env.production.local
```

既に `~/.config/nagi-space/env` があれば上書きせずに止まります。終わると、まだ空の変数の名前を表示します。`R2_ACCOUNT_ID`・`OPERATOR_DIDS`・`SPACE_CREATOR_ALLOWLIST` は Vercel から写し、`R2_ACCESS_KEY_ID`・`R2_SECRET_ACCESS_KEY` は再発行します。

### 再発行の手順

#### OAUTH_PRIVATE_KEY_JWK

```sh
node -e "const {privateKey}=require('crypto').generateKeyPairSync('ec',{namedCurve:'P-256'});console.log(JSON.stringify(privateKey.export({format:'jwk'})))"
```

出た1行を `'` で囲んで env に書きます（端末の履歴とスクロールに残さない）。公開鍵は `/jwks.json` から配られるので、ほかに登録する場所はありません。前の鍵で作った OAuth のセッションは更新できなくなるため、下の「全員をログアウトさせる」も行います。

#### SESSION_SECRET

`openssl rand -base64 48` の値を書きます。保存済みの OAuth のトークンを復号できなくなります。行だけは残り、ログイン中に見えるのにシェアなどが失敗する状態になるので、必ず「全員をログアウトさせる」を行います。

#### 全員をログアウトさせる

自宅DB（本番）で実行します。Space の記録には触れません。利用者はログインし直せば元どおり使えます。

```sql
delete from nagi_space.kv where key like 'oauth:session:%' or key like 'oauth:state:%' or key like 'app:session:%';
```

#### AGENT_SECRET

`openssl rand -base64 48` の値を、env と `~/.config/nagi-space-agent.env` の両方に書き、`nagi-space` と `nagi-space-agent` を再起動します。

#### LiveKit の API キー

LiveKit Cloud の Settings → Keys で作り、env と `~/.config/nagi-space-agent.env` の両方に書きます。Settings → Webhooks の署名のキーも新しいものに変えます。

#### Cloudflare Access のサービストークン

Zero Trust → Access → Service Auth で作り直し（または Rotate）、db.suibari.com のアプリケーションの Service Auth のポリシーに含めます（[release-runbook 3-3](../../notes/release-runbook.md)）。

#### R2 の読み取り用の鍵

R2 → Manage API Tokens で、`room-bot-tan` だけを読める「Object Read only」のトークンを作り、Access Key ID と Secret Access Key を書きます。移行を終えたら、Vercel で使っていた古いトークンを消します。

## 移行の手順

手順 1〜3 は公開中の動きに影響しません。手順 4 から先が実際の切り替えで、オーナーが決めた時刻に行います。

2026-12-27 の時点で、Vercel は `402 DEPLOYMENT_DISABLED` を返していて、Nagi Space は止まっています。space-agent も 2026-12-25 から止めてあります。

### 1. チェックアウト・env・ユニットを置く

```sh
git clone https://github.com/suibari/nagi_space.git ~/services/nagi-space
# PR をマージする前に試すときだけ: git -C ~/services/nagi-space checkout --detach origin/suibari/cf-nagi_space
# env を作る（上の「控えから env を作る」）
cp ~/services/nagi-space/ops/deploy/nagi-space.service ~/.config/systemd/user/
systemctl --user daemon-reload
```

### 2. ビルドして起動する

```sh
~/services/nagi-space/ops/deploy/update.sh main   # マージ前に試すときはブランチ名（suibari/cf-nagi_space）
systemctl --user enable nagi-space                # 再起動後も動かす（linger は有効になっている）
```

### 3. 手元で確かめる

```sh
b=http://127.0.0.1:8795
curl -s -o /dev/null -w '%{http_code}\n' $b/                 # 200
curl -s $b/oauth-client-metadata.json | grep -o '"client_id":"[^"]*"'   # https://nagi-space.suibari.com/… になる
curl -s $b/jwks.json | grep -c '"d"'                         # 0（秘密の鍵が出ていない）
curl -s -o /dev/null -w '%{http_code}\n' $b/api/live         # 200（自宅DBに届いている）
```

ログインは OAuth の戻り先が本番の URL なので、切り替えのあとに確かめます。

### 4. Cloudflare Tunnel に加える

`/etc/cloudflared/config.yml` の `ingress` の、最後の `- service: http_status:404` の前に足します。DNS を切り替えるまで、このホスト名の通信は来ません。

```yaml
- hostname: nagi-space.suibari.com
  service: http://127.0.0.1:8795
```

```sh
sudo cp /etc/cloudflared/config.yml /etc/cloudflared/config.yml.bak-$(date +%Y%m%d)-nagi-space
sudoedit /etc/cloudflared/config.yml
sudo cloudflared --config /etc/cloudflared/config.yml tunnel ingress validate
sudo cloudflared --config /etc/cloudflared/config.yml tunnel ingress rule https://nagi-space.suibari.com/
sudo systemctl restart cloudflared   # 同じトンネルの feed・tts・nagi-og などが数秒切れる
```

### 5. DNS を切り替える

先に、追加プライバシーポリシーの新しい文面（OpenSpec の change `move-hosting-to-home-server`）がオーナーに承認され、動かしている版に入っていることを確かめます。最終更新日（`src/lib/legal/meta.ts` の `PRIVACY_LAST_UPDATED`）は切り替える日に合わせます。

1. Cloudflare の DNS で、`nagi-space` の今のレコード（Vercel への CNAME、DNS only）の値を控えます。戻すときに使います。
2. トンネルへの CNAME に変えます。画面なら、同じレコードの Target を `<config.yml の tunnel の UUID>.cfargotunnel.com`、Proxy status を Proxied にします。コマンドなら次のとおりです。

   ```sh
   cloudflared tunnel route dns --overwrite-dns <config.yml の tunnel の UUID> nagi-space.suibari.com
   ```

3. Vercel の Domains から `nagi-space.suibari.com` を外すのは、手順 8 まで待ちます。

DNS の古い値は、TTL のあいだ残ることがあります。

### 6. 外から確かめる

```sh
curl -sI https://nagi-space.suibari.com/ | grep -iE '^(HTTP|server|cf-ray)'   # 200、server: cloudflare
curl -s https://nagi-space.suibari.com/privacy | grep -cE 'cloudflareinsights|/cdn-cgi/l/email-protection'   # 0
```

これまで DNS only だったので、Cloudflare のプロキシの設定が初めて効きます。次を画面で確かめます。

- **Web Analytics の自動挿入**：nagi-space では切る。解析のタグが入ると、追加プライバシーポリシー（LEGAL-02）の「アクセス解析を使わない」に反する。
- **Email Address Obfuscation**：nagi-space では切る。規約のページの連絡先が書き換えられ、画面の組み立て（hydration）と食い違う。
- **Rocket Loader**：切る。
- **Bot Fight Mode・WAF**：space-agent（Python）、LiveKit の Webhook、PDS による `/oauth-client-metadata.json` と `/jwks.json` の取得を止めていないこと。
- **Browser Cache TTL**：「Respect Existing Headers」。開催中の OGP 画像（5分）が長く残らないようにする。

### 7. space-agent を動かし、通しで確かめる

```sh
systemctl --user start nagi-space-agent
curl -s http://127.0.0.1:8797/health
journalctl --user -u nagi-space-agent -n 20
```

続けて [release-runbook の手順 9](../../notes/release-runbook.md)（ログイン・開始とシェア・入室・字幕・botたん・通報・終了）を行います。LiveKit の Webhook の URL は変わらないので、LiveKit Cloud の設定はそのままです。Webhook が届いていることは、参加者が入室・退室すると一覧の人数が変わることで分かります。

### 8. 自動更新と片付け

1. 自動更新のタイマーを動かします。

   ```sh
   cp ~/services/nagi-space/ops/deploy/nagi-space-update.{service,timer} ~/.config/systemd/user/
   systemctl --user daemon-reload
   systemctl --user enable --now nagi-space-update.timer
   ```

2. 1週間ほど問題が無ければ、Vercel のプロジェクトの Git 連携とドメインを外し、R2 の古いトークンを消します。`sensitive` の値は読み戻せないので、`~/.config/nagi-space/env` の値で動いていることを確かめてからプロジェクトを消します。

3. 同じときに、手元の控えを消します。使わない秘密の写しを残さないためと、開発用のチェックアウトで `npm run build` や `npm run preview` をすると Vite が `.env.production.local` を読み、本番の値が混ざるためです。残したい値は、消す前にパスワードマネージャーへ移します。

   ```sh
   ls -l ~/work/nagi_space/.env.production.local ~/.config/nagi-space/env   # env が 600 であることも見る
   rm ~/work/nagi_space/.env.production.local
   ```

## 戻し方

- **新しい版だけが悪いとき**：タイマーを止めてから、前の版に切り替えます。直した版が main に入ったら、タイマーを戻します。

  ```sh
  systemctl --user stop nagi-space-update.timer
  ls -dt ~/services/nagi-space-releases/*/
  ln -sfn ~/services/nagi-space-releases/<前のコミット> ~/services/nagi-space-releases/current
  systemctl --user restart nagi-space
  ```

- **自宅での運用をやめるとき**：DNS を手順 5 で控えた CNAME と DNS only に戻します。ただし **Vercel が 402 のあいだは、戻しても公開は再開しません**。先に Vercel 側の停止を解く必要があります。また main のコードは adapter-node 向けなので、Vercel でビルドし直すならこの変更も revert します。

## ふだんの運用

- ログ：`journalctl --user -u nagi-space -f`、更新の記録は `journalctl --user -u nagi-space-update`
- 手で更新：`~/services/nagi-space/ops/deploy/update.sh`
- env を変えたら：`systemctl --user restart nagi-space`
- 更新のときは再起動の間（実測で約0.3秒）だけ要求が失敗します。LiveKit の接続は切れません。
- 自動更新は、main のそのコミットの CI（`.github/workflows/ci.yml`）が成功するまで待ちます。CI が失敗したとき、動いていないとき、GitHub に届かないときは今の版のまま動かし続け、15分ごとに見直します。見送った理由は更新の記録に出ます。CI の成功は、だれかが承認したことの確認ではありません。
- 手で更新するとき（`--if-changed` なし）は CI を見ません。
- 自動更新が反映するのはアプリだけです。`agent/`（space-agent）とユニットファイルの変更、DB のマイグレーションは手で反映します。新しいマイグレーションや環境変数が要る変更は、main に入れる前に済ませます。

## アプリの隔離

`nagi-space.service` は、アプリが乗っ取られても被害が広がりにくいように隔離しています。ホームは自分のビルド以外が見えず、ファイルには書けず、`sudo` と docker は使えません。`/tmp` だけは専用の場所に書けます。

ユニットの変更は自動更新では反映されないので、手で写します。

```sh
cp ~/services/nagi-space/ops/deploy/nagi-space.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user restart nagi-space
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8795/api/live   # 200
systemctl --user show nagi-space -p NoNewPrivileges -p ProtectHome          # yes と tmpfs
```

起動しないときは、`git -C ~/services/nagi-space show <前のコミット>:ops/deploy/nagi-space.service` で前のユニットに戻します。

宛先の制限（`IPAddressDeny`）は入れていません。ユーザーユニットでは効かず（警告が出て無視される）、システムのユニットにしても、cloudflared からの要求（127.0.0.1）と名前解決（127.0.0.53）を同じ範囲で受けるので、ループバックは止められないためです。利用者が送信先を決められる通信は、アプリの側（`src/lib/server/safeFetch.ts`）で止めます。

## space-agent の接続先

`SPACE_API_URL=https://nagi-space.suibari.com` のまま使えます。ドメイン・`/agent/sync`・`/agent/context/…`・`AGENT_SECRET` が変わらないためで、設定もコードも変更は要りません。

同じマシンなので `http://127.0.0.1:8795` を直接指すこともできます。トンネルや Cloudflare の設定で同期が止まるときの切り分けに使えます。
