#!/usr/bin/env bash
# fam.sh <tag> [all|ids] : the families in two parts, resumable
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial-s9
for p in 0 1; do (timeout 3000 node $T/fam-$1.mjs $T/store/fam-$1-$p.jsonl $p 2 "${2:-all}" > $T/log/fam-$1-$p.log 2>&1; echo $? > $T/log/fam-$1-$p.rc) & done; wait
