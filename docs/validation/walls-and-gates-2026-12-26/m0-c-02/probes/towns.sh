#!/bin/bash
# towns.sh <plat dir> <outdir> <processes> <list file of "kind seed [HA]">: resumable, one file a town
export PATH=/opt/node24/bin:$PATH; W=$1; export O=$2; N=$3; mkdir -p "$O"; cp /home/user/maps-scratch/waves/trial/{town.mts,cmp.ts} "$W/bench/fr/"; cd "$W/bench" || exit 1
one(){ f="$O/$1-$2${3:+-${3/:/x}}"; [ -s "$f.txt" ] && exit 0; : > "$f.jsonl"; HA=$3 timeout 900 node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/town.mts "$1" "$2" 0 "$f.jsonl" j2 > "$f.log" 2>&1; { grep -a '^[a-z].* 0 ' "$f.log" | tail -1 || tail -2 "$f.log"; } | cut -c1-600 > "$f.txt"; echo "$1 $2 $3: $(cut -c1-300 "$f.txt")"; }
export -f one
xargs -P "$N" -L 1 bash -c 'one $0 $1 $2' < "$4"
echo ALL DONE
