#!/usr/bin/env bash
# lays the parent's lists of known reds when they arrive; ends when <lane key> has LANDED or BLOCKED
R=/home/user/maps-architecture; D=docs/validation/ribbon-switch-2026-12-25; K=$1
while true; do
  for f in reds-j3d.txt reds-prototype.txt; do
    if [ ! -s "$R/$D/$f" ]; then
      git -C $R fetch -q origin claude/youthful-rubin-nvkvm0 2>/dev/null
      if git -C $R cat-file -e "FETCH_HEAD:$D/$f" 2>/dev/null; then git -C $R show "FETCH_HEAD:$D/$f" > "$R/$D/$f"; echo "$(date -u +%H:%MZ) laid $f"; fi
    fi
  done
  L=$(grep -aE "$K (LANDED|BLOCKED|FAIL)" $R/docs/lane-events.log | cut -c1-900)
  if [ -n "$L" ]; then echo "$L"; exit 0; fi
  sleep 120
done
