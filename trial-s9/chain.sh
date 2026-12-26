#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial-s9; cd $T
until [ -f log/fam-l12-0.rc ] && [ -f log/fam-l12-1.rc ]; do sleep 2; done
bash fam.sh l2
for v in base l2; do for p in 0 1; do (timeout 1800 node $T/census-$v.mjs $T/store/census-$v-$p.jsonl $p 2 $T/sample.txt > $T/log/census-$v-$p.log 2>&1; echo $? > $T/log/census-$v-$p.rc) & done; wait; done
touch chain.done
