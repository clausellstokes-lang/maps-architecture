#!/bin/bash
# two.sh <procs>: lays S8's towns on chain-base-1, before and after side by side, the chosen ones first
H=/home/user/maps-scratch/waves/hv; S=/home/user/maps-scratch; export PATH=/root/.local/bin:/opt/node24/bin:$PATH H S
one(){ w=$1; k=$2; s=$3; o=$H/$w; mkdir -p $o; f=$o/$k-$s; [ -s $f.jsonl ] && return; cd $S/$w-wt/plat/bench && timeout 900 node --max-old-space-size=4000 --conditions=plat-source --import tsx fr/town.mts $k $s 0 $f.jsonl SIX=1 > $f.log 2>&1 || tail -3 $f.log > $f.dead; }
export -f one
cat $H/lp.txt $H/lq.txt $H/l77.txt $H/l160.txt | awk '!x[$0]++' | while read k s; do echo cb0 $k $s; echo cb1 $k $s; done | xargs -P ${1:-1} -L 1 bash -c 'one $0 $1 $2'
ls $H/cb0/*.jsonl | wc -l; ls $H/cb1/*.jsonl | wc -l
