#!/bin/bash
# checks.sh <0|1> <out.jsonl> towns... : check.mjs over the towns, four processes at a time; 1 = the plain-geometry strips
cd /home/user/maps-scratch/fa; V=$1; OUT=$2; shift 2; D=$(mktemp -d /home/user/maps-scratch/fa/ck-XXXXXX)
echo "$@" | tr ' ' '\n' | FA_PLAIN=$V D=$D xargs -P 4 -n 3 sh -c 'node check-fast.mjs $FULLFLAG "$@" > "$(mktemp "$D/part-XXXXXX")" 2>&1' _
cat $D/part-* > $OUT
