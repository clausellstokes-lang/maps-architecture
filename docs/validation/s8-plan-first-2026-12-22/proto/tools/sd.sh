#!/bin/bash
# sd.sh <name> "<steady flags>" : the same plan on today's strips and on the exact strips; the share of blocks that differ
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH; Z="--test-size --frame-ha 900 --walled-ha 30"
for t in "integrated 1 $Z" "integrated 2 $Z" "integrated 3 $Z" "integrated 4 $Z" "fusion 1 $Z" "fusion 2 $Z" "fusion 3 $Z" "fusion 4 $Z"; do for u in "a|" "b|--union"; do echo "$1|$2|$t|$u"; done; done | xargs -P 3 -d '\n' -I{} sh -c 'IFS="|"; set -- $0; n=$1; st=$2; t=$3; k=$4; u=$5; IFS=" "; set -- $t; f=$1-$2; node run.mjs --s8 wavexp --load --one ${st:+--steady $st} --run $1 --seed $2 $3 $4 $5 $6 $7 $u --out sd/$n-$f-$k.json > /dev/null' {}
for t in integrated-1 integrated-2 integrated-3 integrated-4 fusion-1 fusion-2 fusion-3 fusion-4; do echo "$1 $t $(node iou.mjs sd/$1-$t-a.json sd/$1-$t-b.json)"; done
