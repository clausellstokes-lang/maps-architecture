#!/bin/bash
# ladder.sh <form> <name> towns... : check.ts's bundle with the two second tries made to print why the first failed (BACK: strips; BAND: trace); lines to dump/<name>-<form>/, rows to logs/<name>-<form>.txt
cd /home/user/maps-scratch/fa; V=$1; N=$2; shift 2; D=$(mktemp -d /home/user/maps-scratch/fa/ck-XXXXXX); mkdir -p dump/$N-$V
echo "$@" | tr ' ' '\n' | SETDUMP=$PWD/dump/$N-$V FA_PLAIN=$V D=$D xargs -P 3 -n 6 sh -c 'node ${BUNDLE:-ladder.mjs} "$@" > "$(mktemp "$D/part-XXXXXX")" 2>&1' _
cat $D/part-* > logs/$N-$V.txt
