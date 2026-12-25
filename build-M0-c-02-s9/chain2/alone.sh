# every red file that is neither on the brief's list nor on REWORDED.md's list of this base's reds, alone at one worker and the same seed
D=/home/user/maps-scratch/waves/build-M0-c-02-s9/chain2; cd /home/user/maps-architecture/plat; mkdir -p $D/alone
grep '^red' $D/sum.txt | grep -oE '[A-Za-z0-9_./-]+\.test\.ts' | sort -u | grep -vE 'kernel/test/arr/bands/|bench/test/(site/summary|calibrate|host|timing)|growth/s5ab/(q173|held)|growth/s5cd/trim|pipeline/base/run|test/ladders/(rungs-s8|coverage)' | while read -r f; do
  n=$(echo "$f" | tr '/' '_'); [ -f $D/alone/$n.rc ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261224 corepack pnpm exec vitest run --maxWorkers=1 $f > $D/alone/$n.log 2>&1 < /dev/null; echo $? > $D/alone/$n.rc
done
