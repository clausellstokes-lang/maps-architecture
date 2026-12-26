#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export OUTD=/home/user/maps-scratch/waves/trial-s14/base CAPD=/home/user/maps-scratch/caps
mkdir -p "$OUTD" "$CAPD"; cd /home/user/maps-scratch/base-wt/plat/bench || exit 1
one(){ f="$OUTD/$1-$2"; [ -s "$f.jsonl" ] && exit 0; CAP="$CAPD/$1-$2.cap" timeout 1500 node --max-old-space-size=3500 --conditions=plat-source --import 'data:text/javascript,globalThis.__FULL=9' --import tsx fr/town.mts "$1" "$2" 0 "$f.jsonl" j3w > "$f.log" 2>&1; echo "$(date -u +%T) $(tail -1 "$f.log" | cut -c1-260)"; }
export -f one
xargs -P 3 -L 1 bash -c 'one $0 $1' < /home/user/maps-scratch/towns40.txt
date -u > "$OUTD/DONE"
