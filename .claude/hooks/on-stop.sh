#!/bin/bash
INPUT=$(cat)
SIGNAL_DIR="/tmp/claude-batch-signals"
if [ -n "$AGENT_NAME" ]; then
  mkdir -p "$SIGNAL_DIR"
  date '+%Y-%m-%d %H:%M:%S' > "$SIGNAL_DIR/done-$AGENT_NAME"
  if [ -n "$LOG_FILE" ]; then
    echo "[HOOK] Stop hook fired for $AGENT_NAME at $(date '+%Y-%m-%d %H:%M:%S')" >> "$LOG_FILE"
  fi
fi
exit 0
