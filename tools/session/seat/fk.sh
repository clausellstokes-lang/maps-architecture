#!/bin/bash
# fk.sh <outdir> <processes> <tag> "kind seed" ... : towns S1 to S5 in wt-join with my trace of how each road of the last stage is laid
export PATH=/opt/node24/bin:$PATH; export O=$1; N=$2; export TAG=$3; shift 3; mkdir -p "$O"; cd /home/user/wt-join/plat/bench || exit 1
one(){ f="$O/$1-$2"; [ -s "$f.jsonl" ] && exit 0; timeout 900 node --max-old-space-size=3500 --conditions=plat-source --import 'data:text/javascript,globalThis.__FK=[];process.on("exit",()=>{for(const r of globalThis.__FK)console.log("FK",JSON.stringify(r))})' --import tsx fr/town.mts "$1" "$2" 0 "$f.jsonl" "$TAG" > "$f.log" 2>&1; }
export -f one
printf '%s\n' "$@" | xargs -P "$N" -L 1 bash -c 'one $0 $1'
echo ALL DONE
