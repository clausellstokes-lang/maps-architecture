#!/bin/bash
# rep.sh <town-base|town-form> <out name> <processes> : S8 alone on the forty captured inputs of the entry's folder; a town that has its output is left.
S=/home/user/maps-scratch/waves/M0-b-03/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH S OUTD=$S/$2 WT=$S/$1/plat/bench
mkdir -p "$OUTD"
one(){ [ -s "$OUTD/$1-$2.jsonl" ] && exit 0; cd "$WT" || exit 1; timeout 600 node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/replay.mts "/home/user/maps-scratch/caps/$1-$2.cap" "/home/user/maps-scratch/waves/trial-s14/base2/$1-$2.jsonl" "$OUTD/$1-$2.jsonl" 2>&1 | tail -1 | cut -c1-400 > "$OUTD/$1-$2.log"; }
export -f one
xargs -P "$3" -L 1 bash -c 'one $0 $1' < /home/user/maps-scratch/towns40.txt
date -u > "$OUTD/DONE"
