echo $$ > /home/user/maps-scratch/waves/check-M0-c-03/s6/D/chain.pid
# The closing check's chain of M0-c-03 S6 (lane check/M0-c-03-close-s6). Re-entrant: a step with an exit-code file is not run again.
# Mirrors: tree (the tree as landed), base (the round's base), pinbase (the base's sources under the tree's tests), m1..m3 (the mutants').
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-c-03/s6; D=$S/D
T=packages/layout/test
unset PLAT_FUZZ_RUNS PLAT_FUZZ_SEED
budget() { python3 /home/user/maps-architecture/tools/test_budget.py "$@"; }
PINS="$T/backbone/graph.test.ts $T/backbone/commit.test.ts $T/backbone/stage.test.ts $T/backbone/frame.test.ts $T/enceinte/bend.test.ts"

# 1. the pins on the base: the tree's tests over the base's sources (rc 1 is wanted; pinbase.json names the red tests)
if [ ! -f $D/pinbase.rc ]; then cd $S/pinbase/plat; W=$(budget)
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile=$D/pinbase.json $PINS > $D/pinbase.log 2>&1; echo $? > $D/pinbase.rc; fi
# 1b. the same files on the tree mirror, same strength and seed (rc 0 is wanted)
if [ ! -f $D/pintree.rc ]; then cd $S/tree/plat; W=$(budget)
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile=$D/pintree.json $PINS > $D/pintree.log 2>&1; echo $? > $D/pintree.rc; fi

# 2. the mutants: 56 and the control, each in its own mirror at one worker, as many at a time as the budget allows (one .rc each in mut/out)
if [ ! -f $D/mutants.rc ]; then cd $S/mut; N=$(budget --mutants)
  python3 mutants.py sweep $N > $D/mutants.log 2>&1; echo $? > $D/mutants.rc; python3 mutants.py table > $D/mutants.md 2>&1; fi

# 3. the checker's own probes on both mirrors (made towns; a few minutes)
for side in base tree; do
  L=$(ls -d $S/$side/plat/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1)
  if [ ! -f $D/probe-$side.rc ]; then cd $S/census/$side; rm -f $S/probe/near-$side.jsonl $S/probe/lattice-$side.jsonl $S/probe/graph-$side.jsonl
    ( node --conditions=plat-source --import "$L" probe.mts $S/$side/plat $S/probe/near-$side.jsonl near 1 6000 && node --conditions=plat-source --import "$L" probe.mts $S/$side/plat $S/probe/lattice-$side.jsonl lattice 1 8000 && node --conditions=plat-source --import "$L" probe2.mts $S/$side/plat $S/probe/graph-$side.jsonl 1 20000 ) > $D/probe-$side.log 2>&1; echo $? > $D/probe-$side.rc; fi
done

# 4. NEAR at full strength on the tree mirror: the item's test folder and the loaned bend.test.ts (near.sh: resumable, one .rc a job)
if [ ! -f $D/near.rc ]; then W=$(budget)
  bash /home/user/maps-architecture/tools/session/near.sh $S/tree/plat $D/near $W $T/backbone $T/enceinte/bend.test.ts > $D/near.log 2>&1; echo $? > $D/near.rc; fi

# 5. the census: 459 towns through S4 on the base and on the tree (one record a derivation), then the twins through S5
if [ ! -f $D/census.rc ]; then W=$(budget); python3 $S/census/run.py census $W > $D/census.log 2>&1; echo $? > $D/census.rc
  python3 $S/census/cmp-towns.py $S/census/census-base.jsonl $S/census/census-tree.jsonl > $D/census-cmp.txt 2>&1; fi
if [ ! -f $D/twins.rc ]; then W=$(budget); python3 $S/census/run.py twins $W > $D/twins.log 2>&1; echo $? > $D/twins.rc
  python3 $S/census/cmp-towns.py $S/census/twins-base.jsonl $S/census/twins-tree.jsonl > $D/twins-cmp.txt 2>&1; fi

# 6. RELATED at 1000 on the tree mirror: its own file list once, then chunks of 12 files, one process and one worker each, one seed
mkdir -p $D/related; cd $S/tree/plat
if [ ! -f $D/related/list.rc ]; then
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest related --run --reporter=json --outputFile=$D/related/list.json -t '^__no_such_test__$' packages/layout/src/backbone/graph.ts packages/layout/src/backbone/commit.ts packages/layout/src/backbone/stage.ts packages/layout/src/backbone/types.ts > $D/related/list.log 2>&1; echo $? > $D/related/list.rc
  python3 - <<'PY'
import json
D='/home/user/maps-scratch/waves/check-M0-c-03/s6/D/related'
r=json.load(open(D+'/list.json')); files=sorted({t['name'] for t in r['testResults']})
open(D+'/files','w').write('\n'.join(files)+'\n')
for i in range(0,len(files),12): open(f'{D}/chunk-{i//12:03d}.files','w').write(' '.join(files[i:i+12])+'\n')
print(len(files),'files')
PY
fi
chunk() { n=$1; [ -f $D/related/$n.rc ] && return 0
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/related/$n.json $(cat $D/related/$n.files) > $D/related/$n.log 2>&1; echo $? > $D/related/$n.rc; }
export -f chunk; export D S
if [ ! -f $D/related.rc ]; then W=$(budget)
  ls $D/related | sed -n 's/^\(chunk-[0-9]*\)\.files$/\1/p' | xargs -P $W -I{} bash -c 'chunk {}'
  miss=0; for f in $D/related/chunk-*.files; do [ -f ${f%.files}.rc ] || miss=1; done; ls $D/related/chunk-*.files > /dev/null 2>&1 || miss=1; echo $miss > $D/related.rc; fi

# 7. the tests of packages/layout/test that read sources from disk (J812), at 1000 in one run
if [ ! -f $D/scantests.rc ]; then cd $S/tree/plat; W=$(budget)
  grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test | sort > $D/scantests.files
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile=$D/scantests.json $(cat $D/scantests.files) > $D/scantests.log 2>&1; echo $? > $D/scantests.rc; fi

# 8. the mirrors as they stand: the mutants' mirrors equal the tree mirror again, the tree mirror equals the tree (packages and bench, sources and tests)
( for m in m1 m2 m3; do diff -rq --exclude=node_modules --exclude=dist --exclude='*.tsbuildinfo' $S/tree/plat/packages $S/$m/plat/packages; done
  diff -rq --exclude=node_modules --exclude=dist --exclude='*.tsbuildinfo' /home/user/maps-architecture/plat/packages $S/tree/plat/packages
  diff -rq --exclude=node_modules --exclude=dist --exclude='*.tsbuildinfo' /home/user/maps-architecture/plat/bench $S/tree/plat/bench
  echo "differences listed above: none if this is the only line" ) > $D/clean.log 2>&1
touch /home/user/maps-scratch/waves/check-M0-c-03/s6/D/chain.done
