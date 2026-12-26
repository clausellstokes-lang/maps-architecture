#!/bin/bash
export PATH=/opt/node24/bin:$PATH; cd /home/user/wt-eh1/plat/bench || exit 1; O=/home/user/maps-scratch/sizes
one(){ f="$O/$1-$2-${3/:/x}"; [ -s "$f.jsonl" ] && return; HA=$3 timeout 900 node --max-old-space-size=4500 --conditions=plat-source --import tsx fr/townq.mts "$1" "$2" 0 "$f.jsonl" SIX=1 > "$f.log" 2>&1; tail -1 "$f.log" | cut -c1-200; }
one relief-3000 2 3600:600 & one relief-3000 4 3600:600 & wait; one relief-3000 4 6400:900 & one relief-3000 4 1600:220 & wait; echo ALL DONE
