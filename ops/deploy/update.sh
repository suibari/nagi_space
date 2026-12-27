#!/usr/bin/env bash
# 指定ブランチの最新を別のフォルダでビルドし、できあがってから nagi-space を切り替える（ops/deploy/README.md）。
# 使い方: update.sh [ブランチ（既定 main）] [--if-changed]
#   --if-changed: 動いている版が最新か、前に起動に失敗した版なら何もしない（nagi-space-update.timer から呼ぶ）
set -euo pipefail

unit="${NAGI_SPACE_UNIT:-nagi-space}"
env_file="${NAGI_SPACE_ENV_FILE:-$HOME/.config/nagi-space/env}"
health_url="${NAGI_SPACE_HEALTH_URL:-http://127.0.0.1:8795/oauth-client-metadata.json}"
keep=3

switch_to() {
  ln -sfn "$1" "$releases/current.next"
  mv -T "$releases/current.next" "$releases/current"
  systemctl --user restart "$unit"
}

healthy() {
  for _ in $(seq 30); do
    curl -fsS -m 5 "$health_url" >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}

# 実行中にこのファイル自身が更新されても壊れないよう、全体を関数にして読み切ってから動かす
main() {
  local branch="${1:-main}" if_changed="${2:-}" root target release previous
  root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
  releases="$root-releases"
  mkdir -p "$releases"
  exec 9>"$releases/.lock"
  flock -n 9 || { echo "別の更新が動いている" >&2; exit 1; }

  cd "$root"
  git fetch --quiet origin "$branch"
  target="$(git rev-parse FETCH_HEAD)"
  release="$releases/$target"
  previous="$(readlink "$releases/current" || true)"
  if [[ "$if_changed" == "--if-changed" ]]; then
    [[ "$previous" == "$release" ]] && exit 0
    [[ "$(cat "$releases/.failed" 2>/dev/null || true)" == "$target" ]] && exit 0
  fi
  git checkout --quiet --detach "$target"

  if [[ ! -f "$release/.built" ]]; then
    git worktree remove --force "$release" 2>/dev/null || rm -rf "$release"
    git worktree prune
    git worktree add --quiet --detach "$release" "$target"
    (cd "$release" && npm ci --no-audit --no-fund)
    # SvelteKit はビルド時にも環境変数の有無を確かめる（値は成果物に入らない）
    (cd "$release" && set -a && . "$env_file" && set +a && npm run build)
    touch "$release/.built"
  fi

  switch_to "$release"
  if ! healthy; then
    echo "$target" >"$releases/.failed"
    echo "起動を確かめられない: ${target:0:7}" >&2
    if [[ -n "$previous" && "$previous" != "$release" && -d "$previous" ]]; then
      switch_to "$previous"
      if healthy; then
        echo "前の版に戻した: $(basename "$previous" | cut -c1-7)" >&2
      else
        echo "前の版に戻したが、これも起動を確かめられない" >&2
      fi
    fi
    exit 1
  fi
  rm -f "$releases/.failed"
  touch "$release"
  echo "$unit updated to ${target:0:7}"

  # 新しい順に keep 個だけ残す
  find "$releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | tail -n "+$((keep + 1))" |
    cut -d' ' -f2- | while read -r old; do
    [[ "$old" == "$previous" ]] || git worktree remove --force "$old"
  done
}

main "$@"
exit
