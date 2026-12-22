#!/usr/bin/env bash
# Deploys the `publish` Neon Function (the admin's "Publish now" button) with the GitHub token from
# the macOS Keychain (item "portfolio-github-dispatch"). The token never appears on screen or in the repo.
#
#   bash scripts/deploy-publish.sh            # code + token
#   bash scripts/deploy-publish.sh --code     # code only, keeps the stored token
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT=young-hall-52283017
BRANCH=br-weathered-wave-bhaxpk2a

npm run -s fn:build:publish >/dev/null
npx -y neonctl@9.22.5 me >/dev/null 2>&1 || npx -y neonctl@9.22.5 auth

ARGS=(functions deploy publish --project-id "$PROJECT" --branch "$BRANCH"
  --src functions/dist/publish/index.mjs --no-bundle --runtime nodejs24)
if [ "${1:-}" != "--code" ]; then
  TOKEN=$(security find-generic-password -s portfolio-github-dispatch -w)
  [ -n "$TOKEN" ] || { echo "Keychain item portfolio-github-dispatch is empty."; exit 1; }
  ARGS+=(--env "GITHUB_TOKEN=$TOKEN")
fi
npx -y neonctl@9.22.5 "${ARGS[@]}" >/dev/null
unset TOKEN
echo "Deployed: https://br-weathered-wave-bhaxpk2a-publish.compute.c-10.eu-central-1.aws.neon.tech/"
