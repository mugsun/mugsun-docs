#!/usr/bin/env bash
# Atomic static site deployment for mugsun-docs to an SSH target (e.g. aliyun-bj).
# The Linux target needs GNU coreutils, find and flock for isolated, atomic publication.
#
# Environment variables (all optional; zero hardcoded IPs or secrets):
#   MUGSUN_DOCS_DEPLOY_HOST     SSH host alias or user@host (default: aliyun-bj)
#   MUGSUN_DOCS_DEPLOY_ROOT     Remote deploy root (default: /opt/mugsun-docs)
#   MUGSUN_DOCS_KEEP_RELEASES   Number of releases to keep (default: 3)
#   MUGSUN_DOCS_SKIP_BUILD      Set to 1 to skip `pnpm run docs:build`
#   MUGSUN_DOCS_RELEASE_ID      Release name (default: git short SHA, unique suffix on reuse)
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
  */|""|*//*|*/./*|*/../*|*/.|*/..|*[!A-Za-z0-9._/-]*)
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
  ""|.|..|.stage.*|*[!A-Za-z0-9._-]*)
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

RELEASES_DIR="${DEPLOY_ROOT}/releases"
remote() {
  # Resolve on the host before creating, publishing or cleaning a stage. Reject linked parents.
  # shellcheck disable=SC2029
  ssh ${SSH_ARGS[@]+"${SSH_ARGS[@]}"} "${DEPLOY_HOST}" \
    "test \"\$(realpath -m -- '${RELEASES_DIR}')\" = '${RELEASES_DIR}' || { echo 'Unsafe releases path' >&2; exit 2; };" "$@"
}

# Never rsync into a published directory, even when retrying the same commit.
STAGE_DIR="$(remote "mkdir -p '${RELEASES_DIR}' && mktemp -d '${RELEASES_DIR}/.stage.XXXXXXXXXX'")"
suffix="${STAGE_DIR##*.}"
if [[ ! "${suffix}" =~ ^[a-zA-Z0-9]{10}$ || "${STAGE_DIR}" != "${RELEASES_DIR}/.stage.${suffix}" ]]; then
  echo "Invalid remote staging directory" >&2
  exit 1
fi
cleanup_stage() {
  remote "rm -rf -- '${STAGE_DIR}'" || echo "Failed to clean remote staging directory" >&2
}
trap cleanup_stage EXIT

echo "==> Syncing ${DIST_DIR}/ -> ${DEPLOY_HOST}:${STAGE_DIR}/"
RSYNC_RSH="ssh"
if [ -n "${SSH_OPTS_RAW}" ]; then
  RSYNC_RSH="ssh ${SSH_OPTS_RAW}"
fi
rsync -az --chmod=Du=rwx,Dg=rx,Do=rx,Fu=rw,Fg=r,Fo=r -e "${RSYNC_RSH}" "${DIST_DIR}/" "${DEPLOY_HOST}:${STAGE_DIR}/"

echo "==> Publishing ${RELEASE_ID} (keep ${KEEP_RELEASES})"
remote bash -s -- "${DEPLOY_ROOT}" "${RELEASE_ID}" "${KEEP_RELEASES}" "${suffix}" <<'EOF'
set -euo pipefail
deploy_root="$1"
release_id="$2"
keep="$3"
releases_dir="${deploy_root}/releases"
stage_dir="${releases_dir}/.stage.$4"
tmp_link="${deploy_root}/.current.next.$4"
current="${deploy_root}/current"

if [ -L "${stage_dir}" ] || [ ! -f "${stage_dir}/index.html" ]; then
  echo "Invalid remote stage or missing index.html" >&2
  exit 1
fi
linked_file="$(find "${stage_dir}" -type l -print -quit)"
if [ -n "${linked_file}" ]; then
  echo "Refusing symlinks in the staged site" >&2
  exit 1
fi

chmod -R a+rX "${stage_dir}"
# The directory lock belongs to fd 9 and is released on exit, including failed publication.
exec 9<"${releases_dir}"
flock -x 9
if [ -L "${current}" ]; then
  target="$(readlink "${current}")"
  if [[ ! "${target}" =~ ^releases/[A-Za-z0-9._-]+$ || "${target}" == releases/.stage.* ||
        "${target}" == releases/. || "${target}" == releases/.. || -L "${deploy_root}/${target}" ]]; then
    echo "Refusing an unmanaged current link" >&2
    exit 1
  fi
elif [ -e "${current}" ]; then
  echo "Expected current to be a release symlink" >&2
  exit 1
fi
if [ -L "${releases_dir}/${release_id}" ]; then
  echo "Refusing a symlink at the requested release" >&2
  exit 1
fi
if [ -d "${releases_dir}/${release_id}" ]; then
  release_id="${release_id}-$4"
fi
release_dir="${releases_dir}/${release_id}"
if [ -e "${release_dir}" ] || [ -L "${release_dir}" ]; then
  echo "Release directory already exists" >&2
  exit 1
fi
touch "${stage_dir}"
ln -sT "releases/${release_id}" "${tmp_link}"
trap 'rm -f -- "${tmp_link}"' EXIT
mv -T "${stage_dir}" "${release_dir}"
if ! mv -Tf "${tmp_link}" "${current}"; then
  # Return the unpublished directory to the caller's EXIT cleanup.
  mv -T "${release_dir}" "${stage_dir}"
  exit 1
fi

active_name="$(basename "$(readlink "${deploy_root}/current")")"
count=1
while IFS= read -r name; do
  case "${name}" in
    ""|.|..|.stage.*|*[!A-Za-z0-9._-]*|"${active_name}") continue ;;
  esac
  [ -d "${releases_dir}/${name}" ] || continue
  [ ! -L "${releases_dir}/${name}" ] || continue
  count=$((count + 1))
  if [ "${count}" -le "${keep}" ]; then
    continue
  fi
  rm -rf -- "${releases_dir:?}/${name}"
done <<LIST
$(ls -1t "${releases_dir}")
LIST

echo "Active release: ${deploy_root}/current -> $(readlink "${deploy_root}/current")"
EOF
trap - EXIT
