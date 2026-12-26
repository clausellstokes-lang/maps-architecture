echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/s20/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/maps-scratch/waves/check-M0-c-01
D=/home/user/maps-scratch/waves/check-M0-c-01/s20
T=/home/user/maps-architecture/plat
cp -a $T $W/m5
for p in $(cd $T && find . -maxdepth 3 -name node_modules -prune); do cp -a $T/$p $W/m1/$p; done
cd $T
x() { ROOT=$1 node_modules/.bin/tsx --conditions=plat-source $2 $3 $4 > $D/$5.log 2>&1; echo $? > $D/$5.rc; }
gates() {
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $D/gates/install.log 2>&1; echo $? > $D/gates/install.rc
  corepack pnpm lint > $D/gates/lint.log 2>&1; echo $? > $D/gates/lint.rc
  corepack pnpm build > $D/gates/build.log 2>&1; echo $? > $D/gates/build.rc
  for it in M0-c-01 M0-c-02 M0-c-03 M0-c-04 build-M0-c-01-notes; do corepack pnpm landed:verify -- flow-7 --item $it > $D/gates/verify-$it.log 2>&1; echo $? > $D/gates/verify-$it.rc; done
  corepack pnpm scan > $D/gates/scan.log 2>&1; echo $? > $D/gates/scan.rc
  python3 $D/mut/run.py > $D/mut/run.log 2>&1; echo $? > $D/mut/run.rc
}
gates &
( x $T $D/probe/turn.mts "" "" turn-tree; x $W/m1 $D/probe/turn.mts "" "" turn-s18; x $W/m1 $W/probe/census.mts $D/census/own-s18.jsonl $D/probe/own40b.json census/own-s18 ) &
( x $T $W/probe/census.mts $D/census/own-tree.jsonl $D/probe/own40b.json census/own-tree; x $T $W/probe/census.mts $D/census/b1-tree.jsonl /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/probe/both-1.json census/b1-tree ) &
wait
cd /home/user/maps-architecture
S=packages/layout/test
bash tools/session/near.sh $T $D/near $(python3 tools/test_budget.py) $S/siting/bank.test.ts $S/siting/rings.test.ts $S/siting/wide.test.ts $S/siting/course.test.ts $S/siting/picks.test.ts $S/siting/apart.test.ts $S/siting/span-water.test.ts $S/siting/stage-edge.test.ts $S/backbone/bridge.test.ts $S/backbone/frame.test.ts $S/backbone/water.test.ts $S/enceinte/course.test.ts $S/enceinte/bend.test.ts $S/growth/s5ab/stage1.test.ts > $D/near.out 2>&1; echo $? > $D/near.rc
cd $T
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/siting) > $D/scans.log 2>&1; echo $? > $D/scans.rc
touch /home/user/maps-scratch/waves/check-M0-c-01/s20/chain.done
