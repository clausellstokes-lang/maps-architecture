#!/bin/bash
# one.sh <name> <kind> <seed> <T json> : one town; raw file out/<name>.json, figures out/fig/<name>.jsonl
cd /home/user/maps-scratch/spec-wt/plat/bench/probe-gy2 || exit 1
O=/home/user/maps-scratch/out; mkdir -p $O/fig $O/log
timeout ${LIM:-1500} node --conditions=plat-source --import tsx town.mts "$2" "$3" "$4" "$O/$1.json" "$O/fig/$1.tmp" > "$O/log/$1.log" 2>&1; rc=$?
if [ -f "$O/fig/$1.tmp" ]; then mv -f "$O/fig/$1.tmp" "$O/fig/$1.jsonl"; else echo "{\"kind\":\"$2\",\"seed\":$3,\"T\":$4,\"thrown\":\"rc $rc\",\"log\":[]}" > "$O/fig/$1.jsonl"; fi
