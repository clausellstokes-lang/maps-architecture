echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/s7/chain.pid
# check/M0-c-01-close-s7's chain (re-entrant: a step with its .rc is not run again). Order: the tree's fast gates, LINE 1's evidence,
# the mutants, the own probes, NEAR, the scan test, RELATED@1000 in chunks, landed:verify.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7; T=/home/user/maps-architecture/plat; R=/home/user/maps-architecture
budget() { python3 $R/tools/test_budget.py; }
step() { n=$1; shift; [ -f $D/gates/$n.rc ] && return 0; ( cd $T && "$@" ) > $D/gates/$n.log 2>&1; echo $? > $D/gates/$n.rc; }
# A — the tree's gates
step install corepack pnpm install --frozen-lockfile
step lint corepack pnpm lint
step build corepack pnpm build
# B — LINE 1's evidence: relief-60 coarse 239 through S3 on both sides, and the mutants' baseline
printf '%s\n' "mb town coarse,239 town-mb-c239" "ma town coarse,239 town-ma-c239" | xargs -P 2 -L 1 bash $D/probe1.sh
if [ ! -f $D/mut/BASE.rc ]; then ( cd $D/md/plat && PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/BASE.json packages/layout/test/siting/shore.test.ts packages/layout/test/siting/decks.test.ts packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/picks.test.ts packages/layout/test/siting/gates.test.ts > $D/mut/BASE.log 2>&1; echo $? > $D/mut/BASE.rc ); fi
# the pins on the BEFORE side (shore.test.ts on the base sources)
if [ ! -f $D/store/pins-mb.rc ]; then ( cd $D/mb/plat && PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/store/pins-mb.json packages/layout/test/siting/shore.test.ts packages/layout/test/siting/decks.test.ts packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/lattice-rows.test.ts packages/layout/test/siting/lattice-rows-base.test.ts > $D/store/pins-mb.log 2>&1; echo $? > $D/store/pins-mb.rc ); fi
# C — the mutants, three mirrors side by side (one file set, one worker each)
printf '%s\n' "ma M0 M1 M2 M3 M4 M5 M6" "mc M7 M8 M9 M10 M11 M12 M13" "md M14 M15 M16 M17 M18 M19 M20" | xargs -P "$(python3 $R/tools/test_budget.py --mutants)" -L 1 bash $D/mut1.sh
for m in ma mc md; do python3 $D/mutants.py restore $D/$m/plat; for f in gates lattice levelset routes slice types; do cmp $D/$m/plat/packages/layout/src/siting/$f.ts $T/packages/layout/src/siting/$f.ts || echo "NOT RESTORED $m $f"; done; done > $D/mut/restore.log 2>&1
# D — the own probes (single processes, as many at a time as the budget prints)
cat > $D/store/jobs.txt <<'J'
mb town coarse,91 town-mb-c91
ma town coarse,91 town-ma-c91
ma hand 3,5 hand-ma-a
ma hand 11,13 hand-ma-b
mb hand 3,5 hand-mb-a
mb hand 11,13 hand-mb-b
ma hug 3,11 hug-ma
ma p1 7,14 p1x-ma
mb p1 7,10 p1x-mb
ma sweep dry,1,600 dry-ma
mb sweep dry,1,600 dry-mb
ma sweep river,1,400 river-ma
mb sweep river,1,400 river-mb
ma sweep riverc,401,520 riverc-ma
mb sweep riverc,401,520 riverc-mb
ma sweep city,1,8 city-ma
mb sweep city,1,8 city-mb
mb town coarse,242 town-mb-c242
ma town coarse,242 town-ma-c242
J
xargs -P "$(budget)" -L 1 bash $D/probe1.sh < $D/store/jobs.txt
# E — NEAR at full strength in the tree
if [ ! -f $D/near/near.rc ]; then ( cd $R && bash tools/session/near.sh $T $D/near "$(budget)" $T/packages/layout/test/siting ) > $D/near/near.log 2>&1; echo $? > $D/near/near.rc; fi
# F — the scan test (reads sources from disk) at 1000
[ -f $D/gates/scantests.rc ] || ( cd $T && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/gates/scantests.json packages/layout/test/siting/one-selection.test.ts > $D/gates/scantests.log 2>&1; echo $? > $D/gates/scantests.rc )
# G — RELATED@1000 over the six changed sources, in chunks of 12 under one seed
S=packages/layout/src/siting
[ -f $D/related/seed ] || echo 823190477 > $D/related/seed
if [ ! -f $D/related/list.rc ]; then ( cd $T && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --reporter=json --outputFile=$D/related/list.json -t '^__no_such_test__$' $S/gates.ts $S/lattice.ts $S/levelset.ts $S/routes.ts $S/slice.ts $S/types.ts > $D/related/list.log 2>&1; echo $? > $D/related/list.rc ); fi
python3 - <<'PY'
import json,os
D='/home/user/maps-scratch/waves/check-M0-c-01/s7/related'
if not os.path.exists(D+'/chunks.txt'):
    r=json.load(open(D+'/list.json'))
    files=sorted({t['name'] for t in r['testResults']})
    open(D+'/files.txt','w').write('\n'.join(files)+'\n')
    with open(D+'/chunks.txt','w') as f:
        for i in range(0,len(files),12): f.write(' '.join(files[i:i+12])+'\n')
PY
i=0
while read -r files; do
  n=$(printf 'chunk-%02d' $i); i=$((i+1))
  [ -f $D/related/$n.rc ] && continue
  # shellcheck disable=SC2086
  ( cd $T && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/related/seed) corepack pnpm exec vitest run --passWithNoTests --maxWorkers="$(budget)" --reporter=default --reporter=json --outputFile=$D/related/$n.json $files > $D/related/$n.log 2>&1; echo $? > $D/related/$n.rc )
done < $D/related/chunks.txt
# H — the record
step verify corepack pnpm landed:verify -- flow-7 --item M0-c-01
step scan corepack pnpm scan
touch /home/user/maps-scratch/waves/check-M0-c-01/s7/chain.done
