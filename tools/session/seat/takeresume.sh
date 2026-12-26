#!/bin/bash
# takeresume.sh <letter>=<branch without wip/> ... : fetches each child's branch and files its resume page on the managing line
cd /home/user/maps-architecture; D=workflows/lane-prompts/session-seats/children/resume; mkdir -p $D
for a in "$@"; do IFS='=' read l b <<< "$a"; timeout 30 git fetch -q origin +refs/heads/wip/$b:refs/remotes/origin/wip/$b; git show origin/wip/$b:$D/$l.md > $D/$l.md 2>/dev/null && echo "$l $(git rev-parse origin/wip/$b) $(wc -l < $D/$l.md) lines" || { rm -f "$D/$l.md"; echo "$l: no page"; }; done
