# census.sh <side> <shard 1..3>
W=/home/user/maps-scratch/waves/build-M0-c-01-s7; cd /home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s7/plat
run() { ZP=$1 timeout 7000 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zprobe/census.test.ts > $2.log 2>&1; echo $? > $2.rc; }
s=$1; n=$2
[ $n = 1 ] && run relief60,coarse,239,239,1,$W/store/$s-relief60c.jsonl $W/store/$s-relief60c
[ $n = 2 ] && run r900,default,12,12,1,$W/store/$s-r900.jsonl $W/store/$s-r900
run small,default,$n,1000,3,$W/store/$s-small-$n.jsonl $W/store/$s-small-$n
touch $W/store/$s-$n.done
