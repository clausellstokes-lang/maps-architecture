#!/bin/bash
# lay.sh <worktree> <outdir> <processes> <list file> [six|full] : lays the towns of a list ("kind seed [areaHa:walledHa]" a line), one process a town, resumable.
# six = S1 to S6 (default), full = S1 to S8. A town whose line stands in <outdir> is not laid again; a process that died leaves <name>.dead with its rc and last lines.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; W=$1; export O=$2; N=$3; L=$(readlink -f "$4"); export MODE=${5:-six}; mkdir -p "$O"; cd "$W/plat/bench" || exit 1
one(){ f="$O/$1-$2${3:+-${3/:/x}}"; [ -s "$f.jsonl" ] && exit 0; [ "$MODE" = full ] && X=(--import 'data:text/javascript,globalThis.__FULL=9') || X=()
  HA=$3 timeout 1500 node --max-old-space-size=4000 --conditions=plat-source "${X[@]}" --import tsx fr/town.mts "$1" "$2" 0 "$f.jsonl" SIX=1 > "$f.log" 2>&1; rc=$?
  [ -s "$f.jsonl" ] || { echo "rc $rc"; tail -3 "$f.log"; } > "$f.dead"; tail -1 "$f.log" | cut -c1-260; }
export -f one
xargs -a "$L" -P "$N" -L 1 bash -c 'one $0 $1 $2'
echo ALL DONE
