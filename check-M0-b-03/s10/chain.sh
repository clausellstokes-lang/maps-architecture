echo $$ > /home/user/maps-scratch/waves/check-M0-b-03/s10/chain.pid
# check/M0-b-03-close-s10: the long runs of the closing check, one after another (J714). Re-entrant: a part with its .rc is not run again.
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-b-03/s10
export ROOT=/home/user/maps-architecture
export TREE=$ROOT/plat
export PLAT_FUZZ_SEED=731906
echo $PLAT_FUZZ_SEED > $D/seed
unset PLAT_FUZZ_RUNS
W() { python3 $ROOT/tools/test_budget.py; }
note() { echo "$(date '+%Y-%m-%d %H:%M') check/M0-b-03-close-s10 CHECKPOINT chain $D: $*" >> $ROOT/docs/lane-events.log; }
mkdir -p $D/p1 $D/near-towns $D/near $D/scans $D/mut $D/census $D/related

# ---- A. probe P1 (mirror, pristine): the town pin on seeds the round does not name -- the run most likely to fail
python3 $D/mutants.py restore > $D/chain-restore-A.txt 2>&1
cp $D/probes/*.test.ts $D/mirror/bench/test/plan-first/
p1() {
  [ -f $D/p1/$1.rc ] && return 0
  cd $D/mirror && PROBE_KIND=$2 PROBE_RIVER=$3 PROBE_SEEDS=$4 corepack pnpm exec vitest run --maxWorkers=1 --silent=false --reporter=default --reporter=json --outputFile=$D/p1/$1.json bench/test/plan-first/zz-probe-seeds.test.ts > $D/p1/$1.log 2>&1
  echo $? > $D/p1/$1.rc
}
export -f p1
printf '%s\n' 'integrated-river integrated 1 13,14,15,16,17,18' 'integrated integrated 0 13,14,15,16,17,18' 'fusion-river fusion 1 13,14,15,16' 'fusion fusion 0 13,14,15,16' | xargs -P "$(W)" -L1 bash -c 'p1 "$@"' _
note "A probe P1 done: $(cd $D/p1 && for f in *.rc; do printf '%s=%s ' "${f%.rc}" "$(cat $f)"; done); next B NEAR towns (tree, full strength, seed $PLAT_FUZZ_SEED)"

# ---- B. NEAR, the four town files (tree, full strength), one process a file
nt() {
  [ -f $D/near-towns/$1.rc ] && return 0
  cd $TREE && corepack pnpm exec vitest run --maxWorkers=1 --silent=false --reporter=default --reporter=json --outputFile=$D/near-towns/$1.json bench/test/plan-first/$1.test.ts > $D/near-towns/$1.log 2>&1
  echo $? > $D/near-towns/$1.rc
}
export -f nt
printf '%s\n' town-integrated-river town-integrated town-fusion-river town-fusion | xargs -P "$(W)" -I{} bash -c 'nt {}'
note "B NEAR towns done: $(cd $D/near-towns && for f in *.rc; do printf '%s=%s ' "${f%.rc}" "$(cat $f)"; done); next C NEAR rest"

# ---- C. NEAR, the item's other folders (tree, full strength, the same seed)
if [ ! -f $D/near.rc ]; then
  cd $ROOT && bash tools/session/near.sh $TREE $D/near "$(W)" packages/layout/test/infill/fabric packages/layout/test/infill/plan packages/testkit/test/layout/infill-fabric > $D/near.log 2>&1
  echo $? > $D/near.rc
fi
note "C NEAR rest rc $(cat $D/near.rc): $(grep '^near rc' $D/near.log); next D scan tests"

# ---- D. the tests of packages/layout/test/infill that read sources from disk (J812), at 1000, one run
if [ ! -f $D/scans/scans.rc ]; then
  cd $TREE && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers="$(W)" --reporter=default --reporter=json --outputFile=$D/scans/scans.json $(cat $D/scans/files) > $D/scans/scans.log 2>&1
  echo $? > $D/scans/scans.rc
fi
note "D scan tests rc $(cat $D/scans/scans.rc); next E mutants on the towns"

# ---- E. mutants against the town pin (mirror): the hand test's survivors, the three the line names, the two harness faults
SURV=$(cd $D/mut && for f in *.hand.rc; do [ "$(cat $f)" = 0 ] && printf '%s ' "${f%.hand.rc}"; done)
echo "$SURV" > $D/mut/hand-survivors.txt
for id in $SURV K1a K1c K2a K3a H1 H2; do
  [ -f $D/mut/$id.town.rc ] && continue
  python3 $D/mutants.py apply $id > $D/mut/$id.town.apply 2>&1 || { echo NOAPPLY > $D/mut/$id.town.rc; continue; }
  cd $D/mirror
  ( corepack pnpm exec vitest run --maxWorkers=1 --silent=false bench/test/plan-first/town-integrated.test.ts -t 'seed 1$' > $D/mut/$id.town-flat.log 2>&1; echo $? > $D/mut/$id.town-flat.rc ) &
  a=$!
  ( corepack pnpm exec vitest run --maxWorkers=1 --silent=false bench/test/plan-first/town-integrated-river.test.ts -t 'seed [12]$' > $D/mut/$id.town-river.log 2>&1; echo $? > $D/mut/$id.town-river.rc ) &
  b=$!
  wait $a $b
  echo "$(cat $D/mut/$id.town-flat.rc) $(cat $D/mut/$id.town-river.rc)" > $D/mut/$id.town.rc
done
python3 $D/mutants.py restore > $D/mut/restore-town.txt 2>&1
note "E mutants on towns done ($(cat $D/mut/restore-town.txt)): $(cd $D/mut && for f in *.town.rc; do printf '%s=%s ' "${f%.town.rc}" "$(cat $f | tr ' ' '/')"; done); next F census"

# ---- F. probe census (mirror, pristine): multi-run ways, rings and loops among the ways S8 is handed
cs() {
  [ -f $D/census/$1.rc ] && return 0
  cd $D/mirror && PROBE_KIND=$2 PROBE_RIVER=$3 corepack pnpm exec vitest run --maxWorkers=1 --silent=false bench/test/plan-first/zz-probe-census.test.ts > $D/census/$1.log 2>&1
  echo $? > $D/census/$1.rc
}
export -f cs
printf '%s\n' 'integrated-river integrated 1' 'integrated integrated 0' 'fusion-river fusion 1' 'fusion fusion 0' | xargs -P "$(W)" -L1 bash -c 'cs "$@"' _
note "F census done: $(cd $D/census && for f in *.rc; do printf '%s=%s ' "${f%.rc}" "$(cat $f)"; done); next G RELATED@1000"

# ---- G. RELATED at 1000 (tree): RELATED's own list (collected once: $D/related/files), by 12 files, the same seed
[ -f $D/related/chunk-00 ] || split -l 12 -d $D/related/files $D/related/chunk-
for c in $D/related/chunk-??; do
  n=$(basename $c)
  [ -f $D/related/$n.rc ] && continue
  cd $TREE && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --passWithNoTests --maxWorkers="$(W)" --reporter=default --reporter=json --outputFile=$D/related/$n.json $(cat $c) > $D/related/$n.log 2>&1
  echo $? > $D/related/$n.rc
done
note "G RELATED@1000 done: $(cd $D/related && for f in chunk-*.rc; do printf '%s=%s ' "${f%.rc}" "$(cat $f)"; done); chain complete"
touch $D/chain.done
