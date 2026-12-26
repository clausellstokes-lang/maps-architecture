#!/bin/bash
# run.sh <out> <jobs> <processes>
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; mkdir -p $1; cd ${TW:-/home/user/maps-scratch/trial-wt}/plat/bench || exit 1
for i in $(seq 0 $(($3-1))); do node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/s21.mts $1 $2 $i $3 > $1.log$i 2>&1 & done; wait; echo DONE
