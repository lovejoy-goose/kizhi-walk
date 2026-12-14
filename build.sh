set -e
mkdir -p dist
node model.mjs
node pack.mjs
node test.mjs
sh html.sh
