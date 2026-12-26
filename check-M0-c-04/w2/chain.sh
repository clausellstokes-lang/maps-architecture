echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/w2/chain.pid
D=/home/user/maps-scratch/waves/check-M0-c-04
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=packages/layout/test/growth/s5ab; C=packages/layout/test/growth/s5cd
# 0. the first chain (mutants stage A, NEAR full, the scan tests) must be over
until [ -e $D/chain.done ]; do sleep 15; done
# 1. a second census of the checker's own: 78 towns with the centre moved to a river (seeds 46 to 58), three processes
if [ ! -e $D/census2.done ]; then
  ( cd /home/user/maps-architecture/plat; export ROOT=/home/user/maps-architecture/plat
    for i in 0 1 2; do node_modules/.bin/tsx --conditions=plat-source $D/probe/census.mts $D/c2/r-$i.jsonl $D/probe/jobs2-$i.json > $D/c2/r-$i.log 2>&1 & done
    wait )
  touch $D/census2.done
fi
# 2. mutants, stage B: every mutant that lived through later-bank.test.ts against the other near files, three mirrors side by side
B="$S/later-course.test.ts $S/later-gates.test.ts $S/later-towns.test.ts $S/held.test.ts $S/held-coarse.test.ts $S/held-unit.test.ts $S/growth.test.ts $C/capacity.test.ts $C/reach.test.ts"
L=""; for f in $D/mut/*.rc; do id=$(basename $f .rc); case $id in base|*.B) continue;; esac; [ "$(cat $f)" = 0 ] && L="$L $id"; done
echo "survivors of stage A:$L" > $D/mutB.list
set -- $L
a=""; b=""; c=""; i=0
for id in "$@"; do case $((i % 3)) in 0) a="$a $id";; 1) b="$b $id";; 2) c="$c $id";; esac; i=$((i + 1)); done
bash $D/run_mut.sh m1 "$B" ".B" $a > $D/mutB-m1.log 2>&1 &
p1=$!
bash $D/run_mut.sh m2 "$B" ".B" $b > $D/mutB-m2.log 2>&1 &
p2=$!
bash $D/run_mut.sh m3 "$B" ".B" $c > $D/mutB-m3.log 2>&1 &
p3=$!
wait $p1; wait $p2; wait $p3
touch $D/mutB.done
touch /home/user/maps-scratch/waves/check-M0-c-04/w2/chain.done
