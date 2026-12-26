D=/home/user/maps-scratch/waves/check-M0-s-02-s2
echo $$ > $D/replay.pid
cd $D/m1/plat
F=$(ls /home/user/maps-scratch/waves/build-M0-s-02-s2/again/*.json | xargs python3 -c "import json,sys;print(' '.join(sorted({r['name'].split('/plat/')[-1] for f in sys.argv[1:] for r in json.load(open(f))['testResults']}-{'packages/testkit/test/layout/infill-fabric/relocate.test.ts'})))")
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261225
for s in tree v1; do
if [ $s = v1 ]; then for t in granularity interior cut; do cp /home/user/maps-scratch/waves/build-M0-s-02-s2/base/plat/packages/tables/data/$t.json $D/m1/plat/packages/tables/data/$t.json; done; fi
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
corepack pnpm exec vitest run --maxWorkers=$W --reporter=json --outputFile=$D/replay-$s.json $F > $D/replay-$s.log 2>&1; echo $? > $D/replay-$s.rc
corepack pnpm exec vitest run --maxWorkers=1 -t 'holed #' --reporter=json --outputFile=$D/reloc-$s.json packages/testkit/test/layout/infill-fabric/relocate.test.ts > $D/reloc-$s.log 2>&1; echo $? > $D/reloc-$s.rc
done
touch $D/replay.done
