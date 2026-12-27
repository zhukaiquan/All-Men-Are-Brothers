#!/bin/zsh
set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${LIANGSHAN_PORT:-8765}"
URL="http://127.0.0.1:${PORT}/"
LOG_FILE="${TMPDIR:-/tmp}/my-liangshan-${PORT}.log"

if ! command -v python3 >/dev/null 2>&1; then
  osascript -e 'display dialog "没有找到 Python 3，暂时无法启动《我的梁山》。" with title "我的梁山" buttons {"知道了"} default button "知道了"'
  exit 1
fi

if ! curl --silent --fail --max-time 2 "$URL" >/dev/null 2>&1; then
  cd "$SCRIPT_DIR" || exit 1
  nohup python3 -m http.server "$PORT" --bind 127.0.0.1 >"$LOG_FILE" 2>&1 &
  server_pid=$!
  for _ in {1..20}; do
    if curl --silent --fail --max-time 1 "$URL" >/dev/null 2>&1; then
      break
    fi
    sleep 0.2
  done
  if ! curl --silent --fail --max-time 2 "$URL" >/dev/null 2>&1; then
    kill "$server_pid" >/dev/null 2>&1 || true
    osascript -e "display dialog \"《我的梁山》没有启动成功。可以查看日志：${LOG_FILE}\" with title \"我的梁山\" buttons {\"知道了\"} default button \"知道了\""
    exit 1
  fi
fi

open "$URL"
