#!/bin/sh
# Serves the website built by 00_build_local_website.sh and opens it in the browser.
set -eu
cd "$(dirname "$0")/.."

if [ ! -f dist/index.html ]; then
  echo "The website is not built yet. Run scripts/00_build_local_website.sh first." >&2
  exit 1
fi

echo "Press Ctrl+C to stop."
# --ignore-lock keeps the server in this terminal, also next to another running one.
exec npm run preview -- --ignore-lock --open
