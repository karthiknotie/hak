#!/usr/bin/env bash
# Builds the site on the VPS and (re)starts it under pm2.
#
# Run from the app folder on the server:   bash deploy.sh
# GitHub Actions runs this on every push to main (.github/workflows/deploy.yml).
#
# The site is served from ./release, not from .next/standalone, because
# `next build` wipes .next/ when it starts: the live site keeps running from
# ./release while the new build is made, then the folders are swapped.
#
# Secrets live in ./.env on the server (never in git); ecosystem.config.js
# reads them.

set -euo pipefail

# Everything is inside a function so bash parses the whole script before
# running it: `git reset` below replaces this file while it runs.
main() {
  cd "$(dirname "$0")"

  # A non-interactive SSH session doesn't load nvm; load it if it's installed.
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  # shellcheck disable=SC1091
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

  local branch="${BRANCH:-main}"

  echo "==> Fetching origin/$branch"
  git fetch --prune origin "$branch"
  git reset --hard "origin/$branch"

  echo "==> Installing dependencies"
  npm ci --no-audit --no-fund

  echo "==> Building"
  npm run build

  echo "==> Assembling release"
  rm -rf release.new
  cp -r .next/standalone release.new
  cp -r public release.new/public
  mkdir -p release.new/.next
  cp -r .next/static release.new/.next/static

  echo "==> Swapping release"
  rm -rf release.old
  [ -d release ] && mv release release.old
  mv release.new release

  echo "==> Restarting"
  pm2 startOrReload ecosystem.config.js --update-env
  pm2 save

  rm -rf release.old
  echo "==> Deployed $(git rev-parse --short HEAD)"
}

main "$@"
exit
