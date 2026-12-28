#!/usr/bin/env bash
# Atomic static site deployment for mugsun-docs to an SSH target (e.g. aliyun-bj).
#
# Environment variables (all optional; zero hardcoded IPs or secrets):
#   MUGSUN_DOCS_DEPLOY_HOST     SSH host alias or user@host (default: aliyun-bj)
#   MUGSUN_DOCS_DEPLOY_ROOT     Remote deploy root (default: /opt/mugsun-docs)
#   MUGSUN_DOCS_KEEP_RELEASES   Number of releases to keep (default: 3)
#   MUGSUN_DOCS_SKIP_BUILD      Set to 1 to skip `pnpm run docs:build`
#   MUGSUN_DOCS_RELEASE_ID      Override release directory name (default: git short SHA)
#   MUGSUN_DOCS_SSH_OPTS        Optional extra ssh arguments (space-separated)
#
# Usage:
#   scripts/deploy-aliyun.sh [--skip-build]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

DEPLOY_HOST="${MUGSUN_DOCS_DEPLOY_HOST:-aliyun-bj}"
DEPLOY_ROOT="${MUGSUN_DOCS_DEPLOY_ROOT:-/opt/mugsun-docs}"
KEEP_RELEASES="${MUGSUN_DOCS_KEEP_RELEASES:-3}"
SKIP_BUILD="${MUGSUN_DOCS_SKIP_BUILD:-0}"
SSH_OPTS_RAW="${MUGSUN_DOCS_SSH_OPTS:-}"

for arg in "$@"; do
  case "${arg}" in
    --skip-build)
      SKIP_BUILD="1"
      ;;
    -h|--help)
      sed -n '2,15p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown argument: ${arg}" >&2
      exit 2
      ;;
  esac
done

case "${DEPLOY_ROOT}" in
  /|""|*[!A-Za-z0-9._/-]*)
    echo "Refusing unsafe DEPLOY_ROOT: ${DEPLOY_ROOT}" >&2
    exit 2
    ;;
  /*)
    ;;
  *)
    echo "DEPLOY_ROOT must be an absolute path: ${DEPLOY_ROOT}" >&2
    exit 2
    ;;
esac

case "${KEEP_RELEASES}" in
  ""|*[!0-9]*)
    echo "KEEP_RELEASES must be a positive integer: ${KEEP_RELEASES}" >&2
    exit 2
    ;;
esac
if [ "${KEEP_RELEASES}" -lt 1 ]; then
  echo "KEEP_RELEASES must be >= 1: ${KEEP_RELEASES}" >&2
  exit 2
fi

cd "${REPO_ROOT}"

if [ -n "${MUGSUN_DOCS_RELEASE_ID:-}" ]; then
  RELEASE_ID="${MUGSUN_DOCS_RELEASE_ID}"
elif git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  RELEASE_ID="$(git rev-parse --short=12 HEAD)"
else
  RELEASE_ID="$(date -u +%Y%m%d%H%M%S)"
fi

case "${RELEASE_ID}" in
  ""|*[!A-Za-z0-9._-]*)
    echo "Refusing unsafe RELEASE_ID: ${RELEASE_ID}" >&2
    exit 2
    ;;
esac

if [ "${SKIP_BUILD}" != "1" ]; then
  echo "==> Building mugsun-docs (DOCS_BASE=/)"
  DOCS_BASE=/ pnpm run docs:build
fi

DIST_DIR="${REPO_ROOT}/.vitepress/dist"
if [ ! -f "${DIST_DIR}/index.html" ]; then
  echo "Build output missing: ${DIST_DIR}/index.html" >&2
  exit 1
fi

SSH_ARGS=()
if [ -n "${SSH_OPTS_RAW}" ]; then
  # shellcheck disable=SC2206
  SSH_ARGS=(${SSH_OPTS_RAW})
fi

RELEASE_DIR="${DEPLOY_ROOT}/releases/${RELEASE_ID}"
echo "==> Ensuring remote release dir ${DEPLOY_HOST}:${RELEASE_DIR}"
ssh ${SSH_ARGS[@]+"${SSH_ARGS[@]}"} "${DEPLOY_HOST}" "mkdir -p '${RELEASE_DIR}'"

echo "==> Syncing ${DIST_DIR}/ -> ${DEPLOY_HOST}:${RELEASE_DIR}/"
RSYNC_RSH="ssh"
if [ -n "${SSH_OPTS_RAW}" ]; then
  RSYNC_RSH="ssh ${SSH_OPTS_RAW}"
fi
rsync -az --delete --chmod=Du=rwx,Dg=rx,Do=rx,Fu=rw,Fg=r,Fo=r -e "${RSYNC_RSH}" "${DIST_DIR}/" "${DEPLOY_HOST}:${RELEASE_DIR}/"

echo "==> Atomically switching ${DEPLOY_ROOT}/current -> releases/${RELEASE_ID} (keep ${KEEP_RELEASES})"
ssh ${SSH_ARGS[@]+"${SSH_ARGS[@]}"} "${DEPLOY_HOST}" bash -s -- "${DEPLOY_ROOT}" "${RELEASE_ID}" "${KEEP_RELEASES}" <<'EOF'
set -euo pipefail
deploy_root="$1"
release_id="$2"
keep="$3"
releases_dir="${deploy_root}/releases"
release_dir="${releases_dir}/${release_id}"
tmp_link="${deploy_root}/.current.next.$$"

if [ ! -f "${release_dir}/index.html" ]; then
  echo "Remote release missing index.html: ${release_dir}" >&2
  exit 1
fi

chmod -R a+rX "${release_dir}"

# Touch release directory so re-deploying the same SHA stays newest in mtime order.
touch "${release_dir}"

# Atomic symlink replacement via rename(2).
ln -s "releases/${release_id}" "${tmp_link}"
mv -Tf "${tmp_link}" "${deploy_root}/current"

active_name="$(basename "$(readlink "${deploy_root}/current")")"
count=0
while IFS= read -r name; do
  [ -z "${name}" ] && continue
  count=$((count + 1))
  if [ "${count}" -le "${keep}" ] || [ "${name}" = "${active_name}" ]; then
    continue
  fi
  rm -rf -- "${releases_dir:?}/${name}"
done <<LIST
$(ls -1t "${releases_dir}")
LIST

echo "Active release: ${deploy_root}/current -> $(readlink "${deploy_root}/current")"
EOF
