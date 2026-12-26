echo $$ > /home/user/maps-scratch/waves/build-e04s9/chain.pid
S=/home/user/maps-scratch/waves/build-e04s9; R=/home/user/maps-architecture; P=$R/plat; X=/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s9/plat; export S X
W() { python3 $R/tools/test_budget.py; }
until [ -e $S/census.done ]; do sleep 10; done
small() { cd $X || return 1; mkdir -p $S/plain $S/s8
  plain() { f="$S/plain/$(echo "$1" | tr -cs 'A-Za-z0-9' '_').json"; [ -s "$f" ] || { corepack pnpm exec tsx --conditions=plat-source $S/probe/s9.mts $X $1 v=0 > "$f.new" 2> "$f.err"; [ -s "$f.new" ] && mv "$f.new" "$f"; }; }
  export -f plain
  [ -e $S/ab-tree.rc ] || { corepack pnpm exec tsx --conditions=plat-source $S/probe/ab.mts $X > $S/ab-tree.txt 2>&1; echo $? > $S/ab-tree.rc; }
  [ -e $S/ab-base.rc ] || { (cd $S/w/plat && corepack pnpm exec tsx --conditions=plat-source $S/probe/ab.mts $S/w/plat > $S/ab-base.txt 2>&1; echo $? > $S/ab-base.rc); }
  for a in "flat 9" "relief60 78 rings=drawn"; do f="$S/s8/$(echo "$a" | tr -cs 'A-Za-z0-9' '_').json"; [ -s "$f" ] || { corepack pnpm exec tsx --conditions=plat-source $S/probe/s9.mts $X $a v=0 s8=1 "dump=$f.dump" > "$f.new" 2> "$f.err"; [ -s "$f.new" ] && mv "$f.new" "$f"; }; done
  [ -e $S/pin.rc ] || { corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/towns-flat.test.ts > $S/pin.log 2>&1; echo $? > $S/pin.rc; }
  xargs -P 1 -d '\n' -I{} bash -c 'plain "{}"' < $S/plain.txt
}
small &
SM=$!
cd $R
if [ ! -e $S/nb.rc ]; then PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $P $S/nb 2 packages/layout/test/infill packages/layout/test/growth > $S/nb.log 2>&1; echo $? > $S/nb.rc; fi
wait $SM
if [ ! -e $S/near.rc ]; then bash tools/session/near.sh $P $S/near $(W) packages/layout/test/districts packages/layout/test/pipeline packages/testkit/test/layout/districts > $S/near.log 2>&1; echo $? > $S/near.rc; fi
if [ ! -e $S/scan.rc ]; then cd $P; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=$(W) --reporter=default --reporter=json --outputFile=$S/scan.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test) > $S/scan.log 2>&1; echo $? > $S/scan.rc; cd $R; fi
touch $S/chain.done
