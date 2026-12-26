#!/bin/bash
# landgo.sh <child, e.g. child-c05s8> <base commit> <item> <tag, e.g. s8> <records, comma>   makes the landing form, pushes it as
# wip/<child>-land and writes the land command to /home/user/maps-scratch/land-<item><tag>.sh (read it, then run it in the background)
set -e
export GIT_PAGER=cat PATH=/root/.local/bin:/opt/node24/bin:$PATH
C=$1; BASE=$2; ITEM=$3; TAG=$4; RECS=$5; N=$(echo $ITEM$TAG | tr -d - | tr 'M' 'm')
cd /home/user/maps-architecture
git fetch -q origin "+refs/heads/wip/$C:refs/remotes/origin/wip/$C"
[ -z "$(git -C /home/user/wt-land status --short)" ] || { echo "wt-land is not clean"; exit 1; }
python3 /home/user/maps-scratch/landform.py wip/$C $BASE $RECS | tee /home/user/maps-scratch/form-$N.log | grep -v "^copied" | cut -c1-200
grep -q "^conflicts 0" /home/user/maps-scratch/form-$N.log || { echo "CONFLICTS: settle them in wt-land"; exit 1; }
cd /home/user/wt-land
# a record the head changed since the child's base: the head's own is kept, else its carried rows are claimed by nobody (J829, landings 135 and 136)
for r in ${RECS//,/ }; do f=plat/docs/build/landed/$r.json; if git cat-file -e HEAD:$f 2>/dev/null && [ "$(git rev-parse HEAD:$f)" != "$(git rev-parse $BASE:$f 2>/dev/null)" ]; then git checkout -q HEAD -- $f; echo "kept the head's record $r"; fi; done
git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "Landing form of wip/$C on the head

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FE9mEvMuSm9X13Ukybgpbt"
git push -q -f origin HEAD:refs/heads/wip/$C-land
cd /home/user/maps-architecture; git fetch -q origin "+refs/heads/wip/$C-land:refs/remotes/origin/wip/$C-land"
{ echo 'set -e'; echo 'cd /home/user/maps-architecture'; echo 'export PATH=/root/.local/bin:/opt/node24/bin:$PATH'
  python3 tools/session/land_flags.py wip/$C-land $ITEM $TAG --msg /home/user/maps-scratch/msg-$N.txt 2>/home/user/maps-scratch/flags-$N.err; } > /home/user/maps-scratch/land-$N.sh
cat /home/user/maps-scratch/flags-$N.err; cut -c1-400 /home/user/maps-scratch/land-$N.sh
echo "form $(git rev-parse --short origin/wip/$C-land); write msg-$N.txt, take $ITEM out of busy.txt, then: nohup bash /home/user/maps-scratch/land-$N.sh > /home/user/maps-scratch/land-$N.log 2>&1 &"
