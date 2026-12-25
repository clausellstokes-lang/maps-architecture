echo $$ > /home/user/maps-scratch/waves/check-M0-b-03/s11/chain.pid
# check/M0-b-03-close-s11: the long runs of the closing check, one after another (J714). Re-entrant: a part with its .rc is not run again.
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-b-03/s11
export ROOT=/home/user/maps-architecture
export TREE=$ROOT/plat
export PLAT_FUZZ_SEED=58120713
echo $PLAT_FUZZ_SEED > $D/seed
unset PLAT_FUZZ_RUNS
W() { python3 $ROOT/tools/test_budget.py; }
note() { echo "$(date '+%Y-%m-%d %H:%M') check/M0-b-03-close-s11 CHECKPOINT chain $D: $*" >> $ROOT/docs/lane-events.log; }
rcs() { (cd $1 && for f in *.rc; do printf '%s=%s ' "${f%.rc}" "$(cat $f)"; done); }
mkdir -p $D/gates $D/p1 $D/p2 $D/p3 $D/p4 $D/near $D/scans $D/related $D/alone $D/mut

# ---- A. the tree's gates that are no test process: install, lint, build, landed:verify, scan
g() { [ -f $D/gates/$1.rc ] && return 0; shift_name=$1; shift; (cd $TREE && "$@") > $D/gates/$shift_name.log 2>&1; echo $? > $D/gates/$shift_name.rc; }
g install corepack pnpm install --frozen-lockfile
g lint corepack pnpm lint
g build corepack pnpm build
g verify-item corepack pnpm landed:verify -- flow-7 --item M0-b-03
g verify-notes corepack pnpm landed:verify -- flow-7 --item build-M0-b-03-notes
g scan corepack pnpm scan
note "A gates: $(rcs $D/gates); next B probes (mirror, pristine)"

# ---- B. the checker's probes (mirror, pristine), each one process at one worker, as many at a time as the budget prints
python3 $D/mutants.py $D/mirror restore > $D/chain-restore-B.txt 2>&1
python3 $D/mutants.py $D/mirror2 restore >> $D/chain-restore-B.txt 2>&1
cp $D/probes/zz-probe-towns.test.ts $D/probes/zz-probe-faces.test.ts $D/probes/zz-probe-switched.test.ts $D/probes/zz-probe-census.test.ts $D/probes/zz-probe-judge.test.ts $D/mirror/bench/test/plan-first/
cp $D/probes/zz-probe-judge-hand.test.ts $D/mirror/packages/layout/test/infill/plan/
pr() { # pr <dir> <name> <file> [VAR=value ...]
  local dir=$1 name=$2 file=$3; shift 3
  [ -f $D/$dir/$name.rc ] && return 0
  cd $D/mirror && env "$@" corepack pnpm exec vitest run --maxWorkers=1 --silent=false --reporter=default --reporter=json --outputFile=$D/$dir/$name.json $file > $D/$dir/$name.log 2>&1
  echo $? > $D/$dir/$name.rc
}
export -f pr
B=bench/test/plan-first
{
  echo "p4 judge-hand packages/layout/test/infill/plan/zz-probe-judge-hand.test.ts X=1"
  echo "p1 towns-integrated-river $B/zz-probe-towns.test.ts PROBE_KIND=integrated PROBE_RIVER=1 PROBE_SEEDS=13,14,15,16"
  echo "p1 towns-integrated $B/zz-probe-towns.test.ts PROBE_KIND=integrated PROBE_RIVER=0 PROBE_SEEDS=13,14,15,16"
  echo "p1 towns-fusion-river $B/zz-probe-towns.test.ts PROBE_KIND=fusion PROBE_RIVER=1 PROBE_SEEDS=13,14,15,16"
  echo "p1 towns-fusion $B/zz-probe-towns.test.ts PROBE_KIND=fusion PROBE_RIVER=0 PROBE_SEEDS=13,14,15,16"
  echo "p2 switched-integrated $B/zz-probe-switched.test.ts PROBE_KIND=integrated PROBE_SEEDS=7,8,9,10"
  echo "p2 switched-fusion $B/zz-probe-switched.test.ts PROBE_KIND=fusion PROBE_SEEDS=7,8,9,10"
  echo "p1 faces-seed3 $B/zz-probe-faces.test.ts PROBE_FACES=60 PROBE_FACE_SEED=3"
  echo "p4 judge-seed5 $B/zz-probe-judge.test.ts PLAT_FUZZ_RUNS=2000"
} | xargs -P "$(W)" -L1 bash -c 'pr "$@"' _
note "B probes P1 P2 P4: p1 $(rcs $D/p1); p2 $(rcs $D/p2); p4 $(rcs $D/p4); next B3 the census P3 (CITY, the towns line 3 names, each answer)"
for t in fusion:23:0:c fusion:48:0:c fusion:36:0:c integrated:10:0:c integrated:17:0:c fusion:25:0:c fusion:83:0:c fusion:87:0:c fusion:92:0:c fusion:118:0:c integrated:38:0:c integrated:57:0:c fusion:2:1:c integrated:2:1:c fusion:61:0:t fusion:2:1:t integrated:2:1:t; do
  echo "p3 $(echo $t | tr ':' '-') $B/zz-probe-census.test.ts PROBE_TOWNS=$t"
done | xargs -P "$(W)" -L1 bash -c 'pr "$@"' _
note "B3 census P3: $(rcs $D/p3); next C stage 2 of the mutants (the survivors of the hand tests, on stress faces and towns)"

# ---- C. stage 2 of the mutants: each survivor of the hand tests against the bench pins of its line, two mirrors, one mutant a mirror
SURV=$(cd $D/mut && for f in *.hand.rc; do [ "$(cat $f)" = 0 ] && printf '%s ' "${f%.hand.rc}"; done)
echo "$SURV" > $D/mut/hand-survivors.txt
s2() { # s2 <mirror> <ids...>
  local MIR=$1; shift
  for id in "$@"; do
    [ -f $D/mut/$id.s2.rc ] && continue
    python3 $D/mutants.py $MIR apply $id > $D/mut/$id.s2.apply 2>&1 || { echo NOAPPLY > $D/mut/$id.s2.rc; continue; }
    cd $MIR
    local steps killed=SURVIVED n=0
    case $id in
      M1*|K*) steps=("PLAT_FUZZ_RUNS=1000|$B/ladder-faces.test.ts|" "X=1|$B/ladder-integrated.test.ts|seed [1-4]\$" "X=1|$B/ladder-integrated-river.test.ts|seed [1-3]\$" "X=1|$B/ladder-fusion.test.ts|seed [1-3]\$");;
      M4*) steps=("PLAT_FUZZ_RUNS=1000|$B/judge.test.ts|" "X=1|$B/judge-towns.test.ts|");;
      *) steps=("X=1|$B/switched.test.ts|");;
    esac
    for s in "${steps[@]}"; do
      n=$((n + 1)); IFS='|' read -r ev file filter <<< "$s"
      if [ -n "$filter" ]; then env $ev corepack pnpm exec vitest run --maxWorkers=1 --silent=false $file -t "$filter" > $D/mut/$id.s2-$n.log 2>&1
      else env $ev corepack pnpm exec vitest run --maxWorkers=1 --silent=false $file > $D/mut/$id.s2-$n.log 2>&1; fi
      r=$?; echo $r > $D/mut/$id.s2-$n.rc
      if [ $r != 0 ]; then killed="killed by step $n: $file $filter"; break; fi
    done
    echo "$killed" > $D/mut/$id.s2.rc
  done
  python3 $D/mutants.py $MIR restore > $D/mut/restore-s2-$(basename $MIR).txt 2>&1
}
A1=""; A2=""; i=0; for id in $SURV; do if [ $((i % 2)) = 0 ]; then A1="$A1 $id"; else A2="$A2 $id"; fi; i=$((i + 1)); done
s2 $D/mirror $A1 & p1=$!
s2 $D/mirror2 $A2 & p2=$!
wait $p1 $p2
note "C stage 2 done (mirrors restored: $(cat $D/mut/restore-s2-mirror.txt 2>/dev/null); $(cat $D/mut/restore-s2-mirror2.txt 2>/dev/null)): $(cd $D/mut && for f in *.s2.rc; do [ -f $f ] && printf '%s=[%s] ' "${f%.s2.rc}" "$(cat $f)"; done); next D NEAR at full strength (tree, seed $PLAT_FUZZ_SEED)"

# ---- D. NEAR at full strength (tree): the item's folders of this round and its fabric, by tools/session/near.sh
if [ ! -f $D/near.rc ]; then
  cd $ROOT && bash tools/session/near.sh $TREE $D/near "$(W)" bench/test/plan-first packages/layout/test/infill/fabric packages/layout/test/infill/plan packages/testkit/test/layout/infill-fabric > $D/near.log 2>&1
  echo $? > $D/near.rc
fi
note "D NEAR rc $(cat $D/near.rc): $(tail -3 $D/near.log | tr '\n' ' ' | cut -c1-300); next E scan tests"

# ---- E. the tests of packages/layout/test/infill that read sources from disk (J812), at 1000, one run
if [ ! -f $D/scans/scans.rc ]; then
  cd $TREE && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers="$(W)" --reporter=default --reporter=json --outputFile=$D/scans/scans.json $(cat $D/scans/files) > $D/scans/scans.log 2>&1
  echo $? > $D/scans/scans.rc
fi
note "E scan tests rc $(cat $D/scans/scans.rc); next F RELATED@1000"

# ---- F. RELATED at 1000 (tree): RELATED's own list collected once, by 12 files, the same seed
if [ ! -s $D/related/files ]; then
  cd $TREE && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers="$(W)" --reporter=json --outputFile=$D/related/list.json -t '^__no_such_test__$' packages/layout/src/infill/bentCutFabric.ts packages/layout/src/infill/plan/edge.ts packages/layout/src/infill/plan/groups.ts packages/layout/src/infill/plan/judge.ts packages/layout/src/infill/plan/ladder.ts packages/layout/src/infill/plan/parts.ts packages/layout/src/infill/plan/refused.ts packages/layout/src/infill/plan/town.ts > $D/related/list.log 2>&1
  echo $? > $D/related/list.rc
  python3 -c "
import json,sys
j=json.load(open('$D/related/list.json'))
names=sorted({t['name'].replace('$TREE/','') for t in j['testResults']})
open('$D/related/files','w').write('\n'.join(names)+'\n')
"
fi
[ -s $D/related/files ] || { echo NOLIST > $D/related/list-failed.rc; note "F RELATED: the list could not be collected"; }
[ -f $D/related/chunk-00 ] || (cd $D/related && [ -s files ] && split -l 12 -d files chunk-)
shopt -s nullglob
for c in $D/related/chunk-??; do
  n=$(basename $c)
  [ -f $D/related/$n.rc ] && continue
  cd $TREE && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --passWithNoTests --maxWorkers="$(W)" --reporter=default --reporter=json --outputFile=$D/related/$n.json $(cat $c) > $D/related/$n.log 2>&1
  echo $? > $D/related/$n.rc
done
note "F RELATED@1000 done ($(wc -l < $D/related/files) files): $(rcs $D/related | tr ' ' '\n' | grep -v '=0$' | tr '\n' ' '); next H the reds alone and on the base"

# ---- H. every red test FILE of RELATED and NEAR: alone at one worker and the same seed in the tree, and on the round's base (mirror2 without the round's sources)
python3 - <<'PY' > $D/alone/files
import json,glob,os
D=os.environ['D']; TREE=os.environ['TREE']
red=set()
for f in glob.glob(D+'/related/chunk-??.json')+glob.glob(D+'/near/*.json')+[D+'/scans/scans.json']:
    try: j=json.load(open(f))
    except Exception: continue
    for t in j.get('testResults',[]):
        if t.get('status')!='passed' and any(a.get('status')=='failed' for a in t.get('assertionResults',[])) or t.get('status')=='failed':
            red.add(t['name'].replace(TREE+'/',''))
print('\n'.join(sorted(red)))
PY
if [ -s $D/alone/files ] && [ ! -f $D/alone/base.done ]; then
  # the base: mirror2 with the round's new sources and tests away and the lent switch taken out of bentCutFabric.ts
  python3 $D/mutants.py $D/mirror2 restore > $D/alone/base-restore.txt 2>&1
  cd $D/mirror2 && rm -f packages/layout/src/infill/plan/ladder.ts packages/layout/src/infill/plan/judge.ts packages/layout/src/infill/plan/edge.ts packages/layout/src/infill/plan/refused.ts packages/layout/src/infill/plan/groups.ts packages/layout/test/infill/plan/ladder.test.ts packages/layout/test/infill/plan/judge.test.ts packages/layout/test/infill/plan/refused.test.ts packages/layout/test/infill/plan/groups.test.ts
  sed -i -e 's/(this\.faults\.kerbRead ?? kerb)/kerb/' -e 's/(run\.faults\.kerbRead ?? kerb)/kerb/' -e 's/, run\.faults\.kerbRead)/)/' packages/layout/src/infill/bentCutFabric.ts
  grep -c "kerbRead" packages/layout/src/infill/bentCutFabric.ts > $D/alone/base-kerbRead-left.txt
  touch $D/alone/base.done
fi
k=0
while read -r f; do
  [ -z "$f" ] && continue
  k=$((k + 1)); n=$(printf 'red-%02d' $k); echo "$n $f" >> $D/alone/index.txt.new
  if [ ! -f $D/alone/$n.tree.rc ]; then
    cd $TREE && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/alone/$n.tree.json $f > $D/alone/$n.tree.log 2>&1; echo $? > $D/alone/$n.tree.rc
  fi
  if [ ! -f $D/alone/$n.base.rc ] && [ -f $D/mirror2/$f ]; then
    cd $D/mirror2 && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/alone/$n.base.json $f > $D/alone/$n.base.log 2>&1; echo $? > $D/alone/$n.base.rc
  fi
done < $D/alone/files
[ -f $D/alone/index.txt.new ] && mv $D/alone/index.txt.new $D/alone/index.txt
# mirror2 back to the tree's files (the base variant undone)
if [ -f $D/alone/base.done ]; then
  for f in packages/layout/src/infill/plan/ladder.ts packages/layout/src/infill/plan/judge.ts packages/layout/src/infill/plan/edge.ts packages/layout/src/infill/plan/refused.ts packages/layout/src/infill/plan/groups.ts packages/layout/test/infill/plan/ladder.test.ts packages/layout/test/infill/plan/judge.test.ts packages/layout/test/infill/plan/refused.test.ts packages/layout/test/infill/plan/groups.test.ts packages/layout/src/infill/bentCutFabric.ts; do cp $TREE/$f $D/mirror2/$f; done
  (cd $TREE && for f in packages/layout/src/infill/bentCutFabric.ts packages/layout/src/infill/plan/*.ts packages/layout/test/infill/plan/*.ts; do cmp -s $f $D/mirror2/$f || echo "DIFFERS $f"; done; echo "mirror2 compared with the tree") > $D/alone/base-undone.txt 2>&1
fi
note "H reds alone: $(cat $D/alone/index.txt 2>/dev/null | wc -l) files: $(rcs $D/alone 2>/dev/null | cut -c1-600); chain complete"
touch $D/chain.done
