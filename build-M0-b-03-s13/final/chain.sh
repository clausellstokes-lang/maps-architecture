echo $$ > /home/user/maps-scratch/waves/build-M0-b-03-s13/final/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/build-M0-b-03-s13/final; P=/home/user/maps-architecture/plat; R=/home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat; B=/home/user/maps-scratch/waves/build-M0-b-03-s13/base/plat
w() { python3 /home/user/maps-architecture/tools/test_budget.py; }
cd $P
# 1. NEAR, full strength, a job a file
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=2026122513 bash /home/user/maps-architecture/tools/session/near.sh $P $D/near $(w) $(cat $D/near.paths) > $D/near.log 2>&1; echo $? > $D/near.rc; }
# 2. the tests of layout/test/infill that read sources from disk, at 1000
[ -f $D/scans.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314513 corepack pnpm exec vitest run --maxWorkers=$(w) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill) > $D/scans.log 2>&1; echo $? > $D/scans.rc; }
# 3. what the changed sources reach: the round's folders at 1000, the others once at 10
mkdir -p $D/related $D/others
[ -f $D/related/list.json ] || corepack pnpm exec vitest related --run -t '^__no_such_test__$' --reporter=json --outputFile=$D/related/list.json $(cat $D/src.txt) > $D/related/list.log 2>&1
[ -f $D/lists.done ] || python3 $D/lists.py > $D/lists.log 2>&1
for c in $(ls $D/related/c.?? ); do
  [ -f $c.rc ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314513 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(w) --reporter=default --reporter=json --outputFile=$c.json $(cat $c) > $c.log 2>&1; echo $? > $c.rc
done
for c in $(ls $D/others/c.?? ); do
  [ -f $c.rc ] && continue
  PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(w) --reporter=default --reporter=json --outputFile=$c.json $(cat $c) > $c.log 2>&1; echo $? > $c.rc
done
# 4. the comparison harnesses, never --apply
mkdir -p $D/ng
ng() { [ -f $D/ng/$1.rc ] || { n=$1; shift; PLAT_BENCH_OUT=$D/ng/$n corepack pnpm bench -- "$@" > $D/ng/$n.log 2>&1; echo $? > $D/ng/$n.rc; }; }
for s in 1 2 3 4 5; do for f in a b; do ng bentcut-$f-$s bentcut-ng --phase $f --frame recorded --attempts 3 --seed $s --workers $(w); done; done
ng fusion-a fusion-ng --phase a --workers $(w)
ng fusion-b fusion-ng --phase b --workers $(w)
# 5. the refusal census before the round: 40 towns at the test size on the round's base
t() { cd $1; node --conditions=plat-source --import tsx bench/test/zz/towns.mts $2 $3 $D/$4 $5 s9 >> $D/$4.log 2>&1; cd $P; }
[ -f $D/before.done ] || { for k in flat@t river@t relief-60@t fusion@t; do t $B $k 1-10 before.jsonl before & done; wait; touch $D/before.done; }
u() { [ -f $D/uncut-$3-$1-$2.rc ] || { cd $R; node --conditions=plat-source --import tsx bench/test/zz/uncut.mts $1 $2 $3 > $D/uncut-$3-$1-$2.txt 2>&1; echo $? > $D/uncut-$3-$1-$2.rc; cd $P; }; }
( u relief-3000 98 new; u relief-3000c 49 new; u relief-3000c 100 new; u relief-3000 1 arena ) & ( u relief-3000 98 arena; u relief-3000c 49 arena ) & ( u relief-3000c 100 arena; u relief-3000 3 arena ) & wait
# 6. S8 at CITY, cold, one town at a time and nothing else running
[ -f $D/cold.done ] || { for i in 1 2 3; do t $R fusion 3 cold.jsonl new; t $R flat 4 cold.jsonl new; done; touch $D/cold.done; }
touch $D/chain.done
