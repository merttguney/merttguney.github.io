#!/usr/bin/env bash
# Stores the Gemini API key as a write-only secret on the `ask` Neon Function.
# The key is read without echo and never lands in shell history or in the repo.
#
#   bash scripts/set-gemini-key.sh
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT=young-hall-52283017
BRANCH=br-weathered-wave-bhaxpk2a

echo "1/3 Building the function bundle…"
npm run -s fn:build >/dev/null

echo "2/3 Neon sign-in (a browser window opens if you are not signed in)…"
npx -y neonctl@latest me >/dev/null 2>&1 || npx -y neonctl@latest auth

read -rsp "3/3 Paste the Gemini API key (hidden) and press Enter: " KEY
echo
[ -n "$KEY" ] || { echo "No key given, nothing changed."; exit 1; }

npx -y neonctl@latest functions deploy ask \
  --project-id "$PROJECT" --branch "$BRANCH" \
  --src functions/dist/index.mjs --no-bundle --runtime nodejs24 \
  --env "GEMINI_API_KEY=$KEY" >/dev/null
unset KEY

echo "Done. Check: $(curl -s https://br-weathered-wave-bhaxpk2a-ask.compute.c-10.eu-central-1.aws.neon.tech/)"
