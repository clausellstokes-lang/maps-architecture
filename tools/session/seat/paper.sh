#!/bin/bash
# paper.sh <our commit> <name>=<base>=<their commit> ... : merges rounds on paper onto our commit one after the other, sources and tests only; prints the files that conflict
cd /home/user/maps-architecture; O=$1; shift
for a in "$@"; do IFS='=' read n b c <<< "$a"; c=$(git rev-parse $c); b=$(git rev-parse $b)
  R=$(git merge-tree --write-tree --name-only --merge-base=$b $O $c 2>/dev/null); T=$(echo "$R" | head -1)
  C=$(echo "$R" | sed -n '2,/^$/p' | grep -v "^$" | grep "^plat/" | grep -v "docs/build\|CLEAN-ROOM\|denylist" | tr '\n' ' ')
  echo "$n $(git diff --name-only $b $c -- plat/packages plat/bench plat/tools | wc -l) files; conflicts outside records: ${C:-none}" | cut -c1-600
  O=$(git -c user.name=Claude -c user.email=noreply@anthropic.com commit-tree $T -p $O -m paper)
done; echo "paper head $O"
