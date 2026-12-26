echo $$ > /home/user/maps-scratch/waves/s20-build/mutants.pid
B=/home/user/maps-scratch/waves/s20-build; O=$B/mut; mkdir -p $O
P=/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s20/plat; cd $P
T=packages/layout/test; S=$T/growth/s5ab
run() { n=$1; shift; [ -e $O/$n.rc ] && return; python3 $B/mut.py --back; [ $n = clean ] || python3 $B/mut.py ${n%%_*} || return
  timeout 900 corepack pnpm exec vitest run --maxWorkers=1 "$@" > $O/$n.log 2>&1; echo $? > $O/$n.rc; python3 $B/mut.py --back; }
for m in 3a 3c 3d 3e 3g; do run $m $T/pipeline/base/outline.test.ts; done
run 3f $T/districts/ribbon.test.ts -t 'no simple ring'
for m in 5a 5b 5d 5e; do run $m $S/wall-foot.test.ts; done
run 5c $S/later-roads.test.ts -t 'nor by such'
for m in 2a 2b 2c 2d 2e; do run $m $S/far-bank.test.ts -t 'LINE 2'; done
run 1a $S/far-bank.test.ts -t 'LINE 1'
run 1b $S/far-bank.test.ts -t 'a row on every'
run 1c $S/far-bank.test.ts -t 'LINE 1'
run 1d $S/later-bank.test.ts -t 'a pocket between'
for m in 4a 4b 4c 4e; do run $m $S/far-bank.test.ts -t 'LINE 4'; done
run 3b $T/districts/outline-towns.test.ts
run 5c_towns $S/wall-foot-towns.test.ts
run 2e_towns $S/far-bank-towns.test.ts -t 'first two'
touch $B/mutants.done
