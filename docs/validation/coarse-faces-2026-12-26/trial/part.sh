#!/usr/bin/env bash
# part.sh <plat> <out dir> <list> <size> <first> <last> [dump]: parts of the list one after another, each its own process, record and exit code
P=$1; O=$2; L=$3; S=$4; A=$5; Z=$6; D=$7; T=/home/user/maps-scratch/waves/trial-s12
cd "$P" || exit 1
for ((i=A;i<Z;i+=S)); do j=$((i+S)); [ $j -gt $Z ] && j=$Z
 timeout 1500 corepack pnpm exec tsx --conditions=plat-source packages/layout/census-s12/${TOOL:-town.ts} "$O" "$L" $i $j $D > "$T/logs/$(basename $O)-$i.log" 2>&1; echo "part $i $j exit $?" >> "$T/logs/$(basename $O)-exits.txt"; done
