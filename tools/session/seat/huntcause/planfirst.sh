#!/bin/bash
# whole towns with the cutter's log for the faces it left whole; $1 processes, then kind:seed …
export PATH=/opt/node24/bin:$PATH; O=/home/user/maps-scratch/huntcause/planfirst; mkdir -p $O; cd /home/user/wt-plan/plat/bench || exit 1; TAG="$(cat /home/user/maps-scratch/huntcause/city.tag.txt),FULL=1"; P=$1; shift
one(){ f=$O/$1-$2.jsonl; [ -s "$f" ] && exit 0; node --max-old-space-size=5000 --conditions=plat-source --import tsx fr/zz-plan.mts $1 $2 150 $f "$TAG" 2>&1 | grep -a "^$1 $2 " | tail -1 | cut -c1-400; }
export -f one; export O TAG
for x in "$@"; do echo ${x%%:*} ${x##*:}; done | xargs -P $P -L 1 bash -c 'one $0 $1'
