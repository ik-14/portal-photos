#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export HOST=127.0.0.1 PORT=4173
url="http://$HOST:$PORT/"
portal_ready() {
  /usr/bin/curl --silent --fail --max-time 2 "$url" | /usr/bin/grep -q '<title>Portal Photos'
}

if portal_ready; then
  /usr/bin/open "$url"
  exit 0
fi
if ! command -v npm >/dev/null; then
  echo "Install Node.js to play Portal Photos."
  exit 1
fi
if [[ ! -x node_modules/.bin/tsx ]]; then
  npm ci --no-audit --no-fund
fi
npm run build
(
  for attempt in {1..40}; do
    if portal_ready; then
      /usr/bin/open "$url"
      break
    fi
    sleep 0.25
  done
) &
echo "Portal Photos is running at $url. Keep this window open while playing. Press Control-C to stop."
exec npm start
