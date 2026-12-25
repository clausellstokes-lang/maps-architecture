#!/usr/bin/env bash
# towns.sh <plat dir> <out dir> <procs> [spec ...]: each town once, skipping those done
P=$1; O=$2; N=$3; shift 3; mkdir -p "$O"
S=("$@"); [ ${#S[@]} = 0 ] && S=(flat:1 flat:2 flat:9 river:9 river:413 relief-60:1 relief-60:6 relief-60:64 relief-60:20:coarse relief-3000:1 relief-3000:100:coarse)
export P O
printf '%s\n' "${S[@]}" | xargs -P "$N" -I{} bash -c 'f=$O/$(echo {} | tr : _); [ -f $f.done ] || { cd $P && timeout 1500 node --conditions=plat-source --import tsx bench/src/site/reader-town.ts {} $f.json > $f.log 2>&1; echo $? > $f.done; }'
echo done > "$O/ALL.done"
