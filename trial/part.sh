#!/usr/bin/env bash
# part.sh <tag> <part> <parts> <list> : one resumable part of the census, its exit code beside it
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial
timeout 5400 node $T/census-$1.mjs $T/store/$1-$2.jsonl $2 $3 $4 ${5:+$T/store/$5-$2.jsonl} > $T/log/$1-$2.log 2>&1
echo $? > $T/log/$1-$2.rc
