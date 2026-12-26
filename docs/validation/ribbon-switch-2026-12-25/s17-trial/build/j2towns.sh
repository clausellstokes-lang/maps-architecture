#!/bin/bash
# j2towns.sh <worktree> <outdir> <processes> "kind seed [HA]" ...  : towns S1 to S5 on a tree, one process a town, resumable
export PATH=/opt/node24/bin:$PATH; W=$1; export O=$2; N=$3; shift 3; mkdir -p "$O"; cd "$W/plat/bench" || exit 1
one(){ f="$O/$1-$2${3:+-${3/:/x}}"; [ -s "$f.txt" ] && exit 0; HA=$3 timeout 900 node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/town.mts "$1" "$2" 0 "$f.jsonl" j2 > "$f.log" 2>&1; { grep -a '^[a-z].* 0 ' "$f.log" | tail -1 || tail -2 "$f.log"; } | cut -c1-600 > "$f.txt"; echo "$1 $2 $3: $(cut -c1-420 "$f.txt")"; }
export -f one
printf '%s\n' "$@" | xargs -P "$N" -L 1 bash -c 'one $0 $1 $2'
echo ALL DONE
