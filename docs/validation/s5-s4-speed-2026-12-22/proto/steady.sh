#!/bin/bash
# steady.sh <form> <pitch> <tag> towns... : the steady thinning, plain and with the repaired outline's points moved by 0 or 1 cm (two draws); dumps in dump/st-<tag>-{0,1,2}
cd /home/user/maps-scratch/fa; F=$1; P=$2; G=$3; shift 3
for i in 0 1 2; do mkdir -p dump/st-$G-$i; [ $i = 0 ] && R= || R=jit; for t in "$@"; do echo "$i $R/$t"; done; done | sed 's/ / /' | C=${CLEAN:-0} F=$F P=$P G=$G xargs -P 3 -L 1 sh -c 'i=$0; R=${1%%/*}; t=${1#*/}; SETDUMP=$PWD/dump/st-$G-$i FA_CLEAN=$C FA_ONE=1 FA_STEADY=$F FA_PITCH=$P FA_REOFF=$R FA_SEED=$i FA_PLAIN=0 node steady.mjs $t > dump/log-$G-$i-$(echo $t | tr : -).txt 2>&1'
for i in 1 2; do python3 proto/wallcmp.py dump/st-$G-0 dump/st-$G-$i; done; cat dump/log-$G-0-* | grep -v "^CHORD\|STEADY\|^RUNG" | grep -v '"bad":\[\]' | cut -c1-200; grep -h "null" dump/log-$G-0-* | grep STEADY | head
