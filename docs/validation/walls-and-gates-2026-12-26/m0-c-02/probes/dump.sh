#!/bin/bash
# dump.sh <kind> <seed> [HA]: the inputs of every layCourse of a town (proto tree), to W/in/
export PATH=/opt/node24/bin:$PATH; W=/home/user/maps-scratch/waves/trial; P=/home/user/maps-scratch/waves/trial-trees/${TREE:-proto}/plat/bench; mkdir -p $W/in $W/dbg; cp $W/town2.mts $P/fr/town2.mts; cp $W/cmp.ts $P/fr/; cd $P
: > $W/dbg/$1-$2.jsonl
HA=$3 DUMP=$W/in node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/town2.mts $1 $2 0 $W/dbg/$1-$2.jsonl dbg 2>&1 | cut -c1-400
