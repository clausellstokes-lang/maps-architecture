echo $$ > /home/user/maps-scratch/waves/build-M0-a-06-fix-s15/chain.pid
D=/home/user/maps-scratch/waves/build-M0-a-06-fix-s15
B=/home/user/maps-scratch/waves/build-a06s15
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture
budget() { python3 /home/user/maps-architecture/tools/test_budget.py; }
bash $D/list.sh > $D/list.out 2>&1; echo $? > $D/list.rc
sha256sum plat/packages/kernel/src/tx/*.ts plat/packages/kernel/test/tx/*.ts plat/packages/kernel/src/warp/warp.ts plat/packages/kernel/src/invariants/batch.ts plat/packages/kernel/test/warp/fixtures.test.ts plat/packages/kernel/test/invariants/fixtures.test.ts > $D/sources.before
bash $B/probe/batch.sh $(budget) < $B/lev5.list > $D/probes.log 2>&1; echo $? > $D/probes.rc
python3 $B/st.py > $D/probes.txt 2>&1
if grep -v "^wedge" $D/probes.txt | grep -q "BAD" || grep -q "THROW" $D/probes.txt; then echo "a wide probe found a fault: the test runs were not started" > $D/STOPPED; touch /home/user/maps-scratch/waves/build-M0-a-06-fix-s15/chain.done; exit 0; fi
env -u PLAT_FUZZ_RUNS PLAT_FUZZ_SEED=20261226 bash tools/session/near.sh plat $D/near $(budget) packages/kernel/test/tx packages/kernel/test/warp packages/kernel/test/invariants > $D/near.log 2>&1; echo $? > $D/near.rc
i=0; while read -r f; do echo "$f" > $D/scan/f-$(printf %02d $i); i=$((i+1)); done < $D/scan/files
ls $D/scan/f-?? | xargs -P $(budget) -I{} bash $D/one.sh {} {}; echo $? > $D/scan.rc
ls $D/rel/part-??? | xargs -P $(budget) -I{} bash $D/one.sh {} {}; echo $? > $D/rel.rc
for f in default along heavy; do n=1200; [ $f = heavy ] && n=800; for a in $(seq 1 200 $n); do echo "e-$f-$a-tree census.mts tree $f $a $((a+199)) $B/out/e-$f-$a-tree.txt"; done; done > $D/census.list; echo "e-reg-tree census.mts tree regressions 0 0 $B/out/e-reg-tree.txt" >> $D/census.list
bash $B/probe/batch.sh $(budget) < $D/census.list > $D/census.log 2>&1; echo $? > $D/census.rc
python3 $D/surv.py > $D/surv.txt 2>&1; echo $? > $D/surv.rc
sha256sum plat/packages/kernel/src/tx/*.ts plat/packages/kernel/test/tx/*.ts plat/packages/kernel/src/warp/warp.ts plat/packages/kernel/src/invariants/batch.ts plat/packages/kernel/test/warp/fixtures.test.ts plat/packages/kernel/test/invariants/fixtures.test.ts > $D/sources.after
python3 $D/sum.py > $D/summary.txt 2>&1; echo $? > $D/sum.rc
touch /home/user/maps-scratch/waves/build-M0-a-06-fix-s15/chain.done
