#!/bin/bash
# sweep.sh <worktree> <out folder> <processes>: the sweep of areas (sweep.py) on a built tree with fr/sweep.mts; resumable
export PATH=/opt/node24/bin:$PATH W=$1 O=$2; mkdir -p "$O"; cd "$W/plat/bench" || exit 1
one(){ f="$O/$1-$2x$3.jsonl"; [ -s "$f" ] && exit 0; timeout 900 node --max-old-space-size=4500 --conditions=plat-source --import tsx fr/sweep.mts "$1" "$2" "$3" "$4" "$f" > "$f.log" 2>&1 || echo "$1 $2 $3 exit $?"; }
export -f one
python3 /home/user/maps-scratch/sweep.py | xargs -P "$3" -L 1 bash -c 'one $0 $1 $2 $3'
echo ALL DONE; cat "$O"/*.jsonl | wc -l
