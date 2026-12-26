#!/bin/bash
# runall.sh <tag>: bundle, lay the 240 towns with a river on four processes, measure, compare with base
cd /home/user/maps-scratch/waves/hx; bash bundle.sh $1 /home/user/maps-scratch/spec-wt/plat || exit 1
rm -f $1-0.jsonl $1-1.jsonl $1-2.jsonl $1-3.jsonl
export QUICK=${2-1}; for p in 0 1 2 3; do node s1lay-$1.mjs $1-$p.jsonl $p 4 towns300.txt > $1-$p.log 2>&1 & done; wait
cat $1-?.log; python3 meas.py $1.json $1-?.jsonl && python3 cmp.py base.json $1.json
