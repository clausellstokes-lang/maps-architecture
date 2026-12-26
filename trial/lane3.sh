#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial; p=$1
for fam in reg A; do timeout 3000 node $T/small-final.mjs $T/store/small-final-$fam-$p.jsonl $p 3 $fam > $T/log/small-final-$fam-$p.log 2>&1; echo $? > $T/log/small-final-$fam-$p.rc; done
bash $T/part.sh final $p 3 all
