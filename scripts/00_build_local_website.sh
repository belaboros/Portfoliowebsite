#!/bin/sh
# Checks the content and builds the website into dist/.
set -eu
cd "$(dirname "$0")/.."

# Install the packages on the first run and after they changed.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci
fi

npm run build
echo "Done. Open the website with scripts/01_open_local_website.sh"
