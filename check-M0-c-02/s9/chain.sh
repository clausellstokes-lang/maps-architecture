echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s9/chain.pid
# check/M0-c-02-close-s9: the closing check's one chain. Re-entrant: a part whose .rc exists is not run again.
# mut (45 mutants, 3 mirrors) -> probe (A, B) -> scan tests @1000 -> NEAR full -> RELATED@1000 in chunks -> reds alone, tree and base.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s9
R=/home/user/maps-architecture
T=$R/plat
SEED=20261225
budget() { python3 $R/tools/test_budget.py; }
unset PLAT_FUZZ_RUNS PLAT_FUZZ_SEED

# 1 — the mutants: one test file each at one worker, as many mirrors as the budget prints (at most 3)
if [ ! -f $D/mut.rc ]; then
  W=$(budget); [ "$W" -gt 3 ] && W=3
  echo "mutants on $W mirrors" > $D/mut.log
  python3 $D/mut/drive.py run $W >> $D/mut.log 2>&1; echo $? > $D/mut.rc
fi

# 2 — the probe (skipped where it ran before the chain)
cd $T
if [ ! -f $D/probe/B.rc ]; then corepack pnpm exec tsx --conditions=plat-source $D/probe/probe.mts $T B 400 > $D/probe/B.log 2>&1; echo $? > $D/probe/B.rc; fi
if [ ! -f $D/probe/A.rc ]; then corepack pnpm exec tsx --conditions=plat-source $D/probe/probe.mts $T A > $D/probe/A.log 2>&1; echo $? > $D/probe/A.rc; fi

# 3 — the scan tests of test/enceinte (J812) at 1000, one run
if [ ! -f $D/scan.rc ]; then
  W=$(budget)
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile.json=$D/scan.json \
    $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/enceinte | sort) > $D/scan.log 2>&1; echo $? > $D/scan.rc
fi

# 4 — NEAR at full strength: the item's folder and its seam (near.sh is resumable by its own .rc files)
if [ ! -f $D/near.rc ]; then
  W=$(budget)
  ( cd $R && PLAT_FUZZ_SEED=$SEED bash tools/session/near.sh plat $D/near $W packages/layout/test/enceinte packages/testkit/test/edge/repins.test.ts ) > $D/near.log 2>&1; echo $? > $D/near.rc
fi

# 5 — RELATED@1000 over the two source files of the round, in chunks of 12 files under one seed
mkdir -p $D/related
cd $T
if [ ! -s $D/related/files.txt ]; then
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest related --run --reporter=json --outputFile.json=$D/related/list.json -t '^__no_such_test__$' \
    packages/layout/src/enceinte/course.ts packages/layout/src/enceinte/water.ts > $D/related/list.log 2>&1; echo $? > $D/related/list.rc
  python3 - $D/related/list.json $T > $D/related/files.txt <<'PY'
import json,sys
r=json.load(open(sys.argv[1])); t=sys.argv[2].rstrip('/')+'/'
for n in sorted({x['name'].replace(t,'') for x in r['testResults']}): print(n)
PY
  ( cd $D/related && split -l 12 -d -a 3 files.txt chunk- )
fi
for c in $D/related/chunk-???; do
  [ -f $c.rc ] && continue
  W=$(budget)
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$W --reporter=default --reporter=json --outputFile.json=$c.json $(cat $c) > $c.log 2>&1; echo $? > $c.rc
done
python3 - $D $T > $D/related/sum.txt <<'PY'
import json,sys,glob,os
d,t=sys.argv[1],sys.argv[2].rstrip('/')+'/'
files=open(d+'/related/files.txt').read().split(); seen=set(); p=f=s=0; reds=[]; bad=[]; redfiles=set()
for c in sorted(glob.glob(d+'/related/chunk-???')):
    try: r=json.load(open(c+'.json'))
    except Exception as e: bad.append(os.path.basename(c)+' '+str(e)[:80]); continue
    p+=r['numPassedTests']; f+=r['numFailedTests']; s+=r.get('numPendingTests',0)
    for x in r['testResults']:
        n=x['name'].replace(t,''); seen.add(n)
        fa=[a for a in x['assertionResults'] if a['status']=='failed']
        for a in fa: reds.append(n+' > '+a['fullName']); redfiles.add(n)
        if x['status']!='passed' and not fa: reds.append(n+' > (the file itself) '+str(x.get('message',''))[:200]); redfiles.add(n)
print(f"RELATED@1000 seed 20261225: {len(seen)} of {len(files)} files, {p} passed, {f} failed, {s} skipped; chunk exit codes "+' '.join(open(c+'.rc').read().strip() for c in sorted(glob.glob(d+'/related/chunk-???')) if os.path.exists(c+'.rc')))
for x in reds: print('  red: '+x)
for x in bad: print('  chunk without a report: '+x)
for x in sorted(set(files)-seen): print('  file not run: '+x)
open(d+'/related/redfiles.txt','w').write(''.join(x+'\n' for x in sorted(redfiles)))
PY

# 6 — every red file alone, one worker, the same seed: in the tree and on the base mirror mb (J176's five bench files are not re-run)
mkdir -p $D/alone
alone1() { # <tree|base> <file> <strength: 1000|full>
  local dir=$T; [ "$1" = base ] && dir=$D/mb
  local n; n=$1-$3-$(echo "$2" | tr '/' '_')
  [ -f $D/alone/$n.rc ] && return 0
  [ -f $dir/$2 ] || { echo "no such file on $1" > $D/alone/$n.log; echo absent > $D/alone/$n.rc; return 0; }
  cd $dir || return 0
  if [ "$3" = full ]; then PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile.json=$D/alone/$n.json "$2" > $D/alone/$n.log 2>&1
  else PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile.json=$D/alone/$n.json "$2" > $D/alone/$n.log 2>&1; fi
  echo $? > $D/alone/$n.rc
}
export -f alone1; export D T SEED
: > $D/alone/jobs.txt
grep -vE '^bench/test/(calibrate|host|timing)/' $D/related/redfiles.txt 2>/dev/null | while read -r f; do echo "tree $f 1000"; echo "base $f 1000"; done >> $D/alone/jobs.txt
# NEAR's red files at full strength (the two files that derive whole cities are left to the successor, by cell)
python3 - $D $T >> $D/alone/jobs.txt <<'PY'
import json,sys,glob
d,t=sys.argv[1],sys.argv[2].rstrip('/')+'/'
red=set()
for j in glob.glob(d+'/near/*.json'):
    try: r=json.load(open(j))
    except Exception: continue
    for x in r['testResults']:
        if x['status']!='passed' and any(a['status']=='failed' for a in x['assertionResults']) or (x['status']=='failed'): red.add(x['name'].replace(t,''))
for n in sorted(red):
    if 'enceinte/s3seeds' in n or 'enceinte/s5seeds' in n: continue
    print('tree',n,'full'); print('base',n,'full')
PY
W=$(budget); [ "$W" -gt 3 ] && W=3
xargs -r -P $W -L 1 bash -c 'alone1 "$0" "$1" "$2"' < $D/alone/jobs.txt
for f in $D/alone/*.rc; do [ -e "$f" ] && echo "$(basename $f .rc) rc=$(cat $f)"; done > $D/alone/sum.txt
touch /home/user/maps-scratch/waves/check-M0-c-02/s9/chain.done
