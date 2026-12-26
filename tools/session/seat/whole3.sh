#!/bin/bash
# whole3.sh <worktree> <outdir> <processes> "kind seed" ... : whole towns S1 to S8 with today's cutter, blocks and districts written out
export PATH=/opt/node24/bin:$PATH; export W=$1 O=$2; N=$3; shift 3; mkdir -p "$O"; cd "$W/plat/bench" || exit 1
one(){ f="$O/$1-$2"; [ -s "$f.jsonl" ] && exit 0; timeout 1500 node --max-old-space-size=4500 --conditions=plat-source --import 'data:text/javascript,globalThis.__FULL=9' --import tsx fr/town.mts "$1" "$2" 0 "$f.jsonl" j3w > "$f.log" 2>&1; tail -1 "$f.log" | cut -c1-260; }
export -f one
printf '%s\n' "$@" | xargs -P "$N" -L 1 bash -c 'one $0 $1'
echo ALL DONE
