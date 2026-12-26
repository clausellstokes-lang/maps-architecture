#!/usr/bin/env bash
# part.sh <p> : one of three resumable parts: the families, then the 4 000 rivers, on the after side; the base side's sample
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/e03s6; p=${1:?}; T=/home/user/maps-scratch/waves/trial
step() { n=$1; shift; [ -f "$D/log/$n.rc" ] && return 0; "$@" > "$D/log/$n.log" 2>&1; echo $? > "$D/log/$n.rc"; }
for fam in reg A; do step small-after-$fam-$p node $D/census/small-after.mjs $D/store/small-after-$fam-$p.jsonl $p 3 $fam; done
step census-after-$p node $D/census/census-after.mjs $D/store/census-after-$p.jsonl $p 3 all
step small-base92-$p node $D/census/small-base.mjs $D/store/small-base92-$p.jsonl $p 3 "$(cat $T/ids92.txt)"
step census-base-sample-$p node $D/census/census-base.mjs $D/store/census-base-sample-$p.jsonl $p 3 $D/census/sample.txt
