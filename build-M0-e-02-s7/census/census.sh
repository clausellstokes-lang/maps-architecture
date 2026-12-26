#!/bin/bash
# census.sh <tag> <list>: three processes
cd /home/user/maps-scratch/waves/build-M0-e-02-s7/census
for p in 0 1 2; do node s1-$1.mjs $2-$1-$p.jsonl $p 3 $2.txt > $2-$1-$p.log 2>&1 & done; wait
touch $2-$1.done
