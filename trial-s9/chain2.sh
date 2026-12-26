#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial-s9; cd $T
until [ -f log/census-base-0.rc ] && [ -f log/census-base-1.rc ]; do sleep 2; done
for p in 0 1; do (timeout 1800 node $T/census-fin2.mjs $T/store/census-fin2-$p.jsonl $p 2 $T/sample.txt > $T/log/census-fin2-$p.log 2>&1; echo $? > $T/log/census-fin2-$p.rc) & done; wait
bash fam.sh fin2
touch chain2.done
