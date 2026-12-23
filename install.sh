#!/usr/bin/env bash
# ninecode installer.
#
# Public repo:
#   curl -fsSL https://raw.githubusercontent.com/NineAIGroup/ninecode/internal-dev/v1/install.sh | bash
#
# Private repo (token needs read access to the repo; never hardcode one):
#   export GITHUB_TOKEN=<your token>
#   curl -fsSL -H "Authorization: Bearer $GITHUB_TOKEN" \
#     https://raw.githubusercontent.com/NineAIGroup/ninecode/internal-dev/v1/install.sh | bash
#
# Environment:
#   GITHUB_TOKEN          optional; when set, release lookup and asset
#                         downloads go through api.github.com with
#                         Authorization + Accept: application/octet-stream,
#                         which works for private repos/releases.
#   NINECODE_VERSION      version to install (default: latest ninecode-v* release)
#   NINECODE_INSTALL_DIR  install directory (default: ~/.local/bin)
#   NINECODE_REPO         GitHub repo (default: NineAIGroup/ninecode)
#   NINECODE_API_BASE     GitHub API base (default: https://api.github.com;
#                         override for GitHub Enterprise or local testing)
set -euo pipefail

repo="${NINECODE_REPO:-NineAIGroup/ninecode}"
install_dir="${NINECODE_INSTALL_DIR:-$HOME/.local/bin}"
api_base="${NINECODE_API_BASE:-https://api.github.com}"
token="${GITHUB_TOKEN:-}"

case "$(uname -s)" in
  Darwin) platform="darwin" ;;
  Linux) platform="linux" ;;
  *)
    echo "ninecode: unsupported OS $(uname -s); download manually from https://github.com/$repo/releases" >&2
    exit 1
    ;;
esac

case "$(uname -m)" in
  arm64 | aarch64) arch="arm64" ;;
  x86_64 | amd64) arch="x64" ;;
  *)
    echo "ninecode: unsupported architecture $(uname -m)" >&2
    exit 1
    ;;
esac

# curl with auth header when a token is present.
api_curl() {
  if [ -n "$token" ]; then
    curl -fsSL -H "Authorization: Bearer $token" -H "Accept: application/vnd.github+json" "$@"
  else
    curl -fsSL -H "Accept: application/vnd.github+json" "$@"
  fi
}

version="${NINECODE_VERSION:-}"
if [ -z "$version" ]; then
  version="$(
    api_curl "$api_base/repos/$repo/releases?per_page=20" |
      grep -o '"tag_name": *"ninecode-v[^"]*"' |
      head -n 1 |
      sed -E 's/.*"ninecode-v([^"]+)".*/\1/'
  )"
  if [ -z "$version" ]; then
    echo "ninecode: no ninecode-v* release found for $repo; set NINECODE_VERSION (and GITHUB_TOKEN if the repo is private)" >&2
    exit 1
  fi
fi

asset="ninecode-${version}-${platform}-${arch}.tar.gz"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

download() {
  # download <asset-name> <output-file>
  if [ -n "$token" ]; then
    # Private-safe path: resolve the asset id, then download via the API
    # asset endpoint (the browser download URL requires a web session).
    local release_json asset_id
    release_json="$(api_curl "$api_base/repos/$repo/releases/tags/ninecode-v${version}")"
    asset_id="$(
      printf '%s' "$release_json" |
        grep -o '"url": *"[^"]*/releases/assets/[0-9]*"\|"name": *"[^"]*"' |
        awk -v want="$1" '
          /\/releases\/assets\// { match($0, /assets\/[0-9]+/); id = substr($0, RSTART + 7, RLENGTH - 7) }
          /"name":/ { gsub(/.*: *"|"$/, ""); if ($0 == want) { print id; exit } }
        '
    )"
    if [ -z "$asset_id" ]; then
      echo "ninecode: asset $1 not found in release ninecode-v${version}" >&2
      exit 1
    fi
    curl -fsSL \
      -H "Authorization: Bearer $token" \
      -H "Accept: application/octet-stream" \
      -o "$2" "$api_base/repos/$repo/releases/assets/$asset_id"
  else
    curl -fsSL -o "$2" "https://github.com/$repo/releases/download/ninecode-v${version}/$1"
  fi
}

echo "ninecode: downloading $asset"
download "$asset" "$tmp/$asset"
download "checksums.txt" "$tmp/checksums.txt"

expected="$(grep " $asset\$" "$tmp/checksums.txt" | awk '{print $1}' || true)"
if [ -n "$expected" ]; then
  if command -v sha256sum >/dev/null 2>&1; then
    actual="$(sha256sum "$tmp/$asset" | awk '{print $1}')"
  else
    actual="$(shasum -a 256 "$tmp/$asset" | awk '{print $1}')"
  fi
  if [ "$actual" != "$expected" ]; then
    echo "ninecode: checksum mismatch for $asset" >&2
    exit 1
  fi
  echo "ninecode: checksum verified"
else
  echo "ninecode: warning: no checksum entry for $asset, skipping verification" >&2
fi

tar --no-same-owner -xzf "$tmp/$asset" -C "$tmp"
mkdir -p "$install_dir"
install -m 0755 "$tmp/ninecode-${version}-${platform}-${arch}/ninecode" "$install_dir/ninecode"

echo "ninecode: installed $("$install_dir/ninecode" --version) to $install_dir/ninecode"
case ":$PATH:" in
  *":$install_dir:"*) ;;
  *) echo "ninecode: note: $install_dir is not on your PATH" ;;
esac
