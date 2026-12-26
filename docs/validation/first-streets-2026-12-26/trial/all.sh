#!/usr/bin/env bash
# all.sh <base|proto> <out name> <processes>: the whole count, resumable; ends with a done-file
T=/home/user/maps-scratch/waves/trial; side=$1; out=$T/$2; n=$3; mkdir -p $out
L=${LIST:-ep20:1-60,smallriver:1-100,flat:1-100,river:1-100,r60:1-60,r60c:1-60,r3000:1-40}
for ((i=0;i<n;i++)); do $T/run.sh $side count.mts $out $L $i/$n >> $out.$i.log 2>&1 & done
wait; echo done > $out.done
