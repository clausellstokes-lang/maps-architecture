#!/bin/bash
# srcjoin.sh <our commit> <message> <name>=<base>=<their commit> ... : lays the rounds' plat/packages and plat/bench alone on our commit, by plumbing (no worktree); prints the new commit, or the files that conflict and stops
cd /home/user/maps-architecture || exit 1; O=$(git rev-parse $1); M=$2; shift 2; export GIT_AUTHOR_NAME=Claude GIT_AUTHOR_EMAIL=noreply@anthropic.com GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com
for a in "$@"; do IFS='=' read n b c <<< "$a"; b=$(git rev-parse $b); c=$(git rev-parse $c); I=$(mktemp -u /home/user/maps-scratch/paper/idx.XXXX)
  GIT_INDEX_FILE=$I git read-tree $b; git diff --binary $b $c -- plat/packages plat/bench ':!plat/packages/testkit/baselines/denylist-allow.json' | GIT_INDEX_FILE=$I git apply --cached - || { echo "$n: patch does not lay on its own base"; exit 1; }
  S=$(git commit-tree $(GIT_INDEX_FILE=$I git write-tree) -p $b -m "$n: sources"); R=$(git merge-tree --write-tree --name-only --merge-base=$b $O $S); rc=$?; T=$(echo "$R" | head -1)
  [ $rc = 0 ] || { echo "$n: conflicts"; echo "$R" | sed -n '2,/^$/p' | head -12; exit 1; }
  O=$(git commit-tree $T -p $O -m "$M: $n"); echo "$n laid ($(git diff --name-only $b $S | wc -l) files)"
done; echo "$O"
