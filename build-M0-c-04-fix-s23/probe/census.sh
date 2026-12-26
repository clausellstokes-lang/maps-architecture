#!/usr/bin/env bash
# census.sh <copy dir> <store> <procs> <list file>
W=/home/user/maps-scratch/waves/build-M0-c-04-fix-s23
C=$1; S=$2; N=$3; L=$4; mkdir -p "${S:?}"
export C S W
one() { t=$1; f="${S:?}/${t/:/-}.jsonl"; [ -s "$f" ] && exit 0; cd "$C" && node_modules/.bin/tsx --conditions=plat-source "$W/probe/town.mts" "$f" "$t" > "${S:?}/${t/:/-}.log" 2>&1; }
export -f one
xargs -P "$N" -I{} bash -c 'one {}' < "$L"
