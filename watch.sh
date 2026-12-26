#!/usr/bin/env bash
# ends (and wakes the session) when a new F title is written or when reds-j3e.txt first arrives; reds-j3e.txt is laid at $S/reds-j3e.txt
R=/home/user/maps-architecture; S=/home/user/maps-scratch/batch; mkdir -p $S/f-titles; touch $S/f-seen
f=docs/validation/ribbon-switch-2026-12-25/reds-j3e.txt
for i in $(seq 1 115); do
  ls $S/f-titles | sort > $S/f-now
  new=$(comm -13 $S/f-seen $S/f-now); if [ -n "$new" ]; then sleep 5; cp $S/f-now $S/f-seen; echo "NEW F: $new"; exit 0; fi
  if [ ! -f $S/reds-j3e.txt ] && [ $((i % 5)) = 1 ]; then
    git -C $R fetch -q origin claude/youthful-rubin-nvkvm0 2>/dev/null
    if git -C $R cat-file -e origin/claude/youthful-rubin-nvkvm0:$f 2>/dev/null; then git -C $R show origin/claude/youthful-rubin-nvkvm0:$f > $S/reds-j3e.txt; echo "reds-j3e is here"; exit 0; fi
  fi
  sleep 60
done
echo "nothing new"
