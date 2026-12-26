#!/bin/bash
# sizes.sh: whole towns S1 to S8 of several sizes on the newest tree, HQ's town.mts
export PATH=/opt/node24/bin:$PATH; cd /home/user/wt-eh1/plat/bench || exit 1; O=/home/user/maps-scratch/sizes
one(){ f="$O/$1-$2-${3/:/x}"; [ -s "$f.jsonl" ] && return; HA=$3 timeout 900 node --max-old-space-size=4500 --conditions=plat-source --import 'data:text/javascript,globalThis.__FULL=9' --import tsx fr/townq.mts "$1" "$2" 0 "$f.jsonl" SIX=1 > "$f.log" 2>&1; tail -1 "$f.log" | cut -c1-200; }
for s in 100:8 200:20 400:36 900:120; do one river 5 $s; one river 8 $s; one flat 3 $s; done; one river 5 2500:450
echo ALL DONE
