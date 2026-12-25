echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s8/chain.pid
# check/M0-c-02-close-s8's chain (re-entrant: a step with its .rc is not run again). Order: the tree's fast gates, the pins on the
# BEFORE side, the mutants, the own census and its replay, NEAR at full strength, the scan tests, RELATED@1000 in chunks, landed:verify.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s8; T=/home/user/maps-architecture/plat; R=/home/user/maps-architecture
L=packages/layout; E=$L/test/enceinte; G=$L/test/growth/s5ab
budget() { python3 $R/tools/test_budget.py; }
step() { n=$1; shift; [ -f $D/gates/$n.rc ] && return 0; ( cd $T && "$@" ) > $D/gates/$n.log 2>&1; echo $? > $D/gates/$n.rc; }
mkdir -p $D/gates $D/mut $D/store/runs $D/near $D/related $D/pins
# A — the tree's gates
step install corepack pnpm install --frozen-lockfile
step lint corepack pnpm lint
step build corepack pnpm build
step scan corepack pnpm scan
step verify corepack pnpm landed:verify -- flow-7 --item M0-c-02
# B — the round's pins: red on the BEFORE side (mb = the tree's tests over the base sources), green on the AFTER side (ma), one seed
PINS="$E/crossing.test.ts $E/corner.test.ts $E/oneroad.test.ts $E/bandslack.test.ts $E/siteseeds.test.ts $E/fwall.test.ts $E/ways.test.ts $E/strips.test.ts $E/corridor.test.ts $E/chord.test.ts $E/bend.test.ts $G/second-try.test.ts $G/later-gates.test.ts $G/span.test.ts $L/test/pipeline/base/loose.test.ts"
pin1() { m=$1; [ -f $D/pins/$m.rc ] && return 0; ( cd $D/$m/plat && PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/pins/$m.json $PINS > $D/pins/$m.log 2>&1; echo $? > $D/pins/$m.rc ); }
pin1 mb & pin1 ma & wait
# the seed-242 cell of s3seeds (its derivation part of the default run) on the BEFORE side, alone
[ -f $D/pins/mb-s3-242.rc ] || ( cd $D/mb/plat && PLAT_SITE_SEEDS=full PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/pins/mb-s3-242.json $E/s3seeds.test.ts -t 'coarse .1 seeds' > $D/pins/mb-s3-242.log 2>&1; echo $? > $D/pins/mb-s3-242.rc )
# C — the mutants: a batch of as many as the budget prints, one mirror each (mc, md, me), one worker each
[ -f $D/mut/BASE.rc ] || bash $D/mut1.sh mc BASE
[ -f $D/mut/BASE3.rc ] || bash $D/mut1.sh mc BASE3
ids=$(for i in $(python3 $D/mutants.py ids); do [ -f $D/mut/$i.rc ] || echo $i; done)
set -- $ids
while [ $# -gt 0 ]; do
  n=$(python3 $R/tools/test_budget.py --mutants); i=0
  for m in mc md me; do
    [ $i -ge $n ] && break; [ $# -eq 0 ] && break
    bash $D/mut1.sh $m $1 & shift; i=$((i+1))
  done
  wait
done
for m in mc md me; do python3 $D/mutants.py restore $D/$m/plat; for f in src/enceinte/water.ts src/enceinte/trace.ts src/enceinte/strips.ts src/enceinte/commit.ts src/growth/boundary.ts src/pipeline/base.ts test/enceinte/support.ts test/enceinte/q173sites.test.ts; do cmp $D/$m/plat/$L/$f $T/$L/$f || echo "NOT RESTORED $m $f"; done; done > $D/mut/restore.log 2>&1
# D — the own census: AFTER (ma) on the whole sample, BEFORE (mb) on the named towns and the controls; then BEFORE on every town
#     the AFTER side refuses (so that 'never rising' is measured)
cat > $D/store/jobs.txt <<'J'
mb r60,default,42,S5
ma r60,default,42,S5
ma r60,coarse,239,S5
ma r60,coarse,242,S5
mb r3000t,default,13,S3
ma r3000t,default,13,S3
mb r3000t,default,1,S3
ma r3000t,default,1,S3
mb r3000t,default,3,S3
ma r3000t,default,3,S3
mb r3000t,default,2,S3
ma r3000t,default,2,S3
mb r3000t,default,33,S3
ma r3000t,default,33,S3
ma r3000,default,1,S5
mb r3000,default,1,S5
ma r3000,default,3,S5
mb r3000,default,3,S5
ma r3000,default,2,S5
ma r3000,default,4,S5
ma r3000,coarse,5,S5
ma r3000,coarse,6,S5
ma r60,coarse,201,S5
mb r60,coarse,201,S5
ma r60,coarse,202,S5
ma r60,coarse,203,S5
ma r60,coarse,204,S5
ma r60,default,1,S5
mb r60,default,1,S5
ma r60,default,118,S5
ma r60,default,2,S5
ma r60,default,3,S5
ma r60,default,4,S5
ma river,default,3,S5
mb river,default,3,S5
ma river,default,4,S5
ma river,default,5,S5
ma river900,default,8,S5
mb river900,default,8,S5
ma river900,default,12,S5
ma river900,default,14,S5
ma rivern,default,1,S5
ma rivern,default,6,S5
ma r3000t,default,2,S5
mb r3000t,default,2,S5
J
xargs -P "$(budget)" -L 1 bash $D/probe1.sh < $D/store/jobs.txt
python3 - <<'PY' > $D/store/jobs2.txt
import json
D='/home/user/maps-scratch/waves/check-M0-c-02/s8/store/'
seen=set()
try:
    for l in open(D+'mb.jsonl'): seen.add(json.loads(l)['name'])
except FileNotFoundError: pass
for l in open(D+'ma.jsonl'):
    r=json.loads(l)
    if (r['refusals'] or r['thrown'] or r['bugs']) and r['name'] not in seen:
        print('mb %s,%s,%s,%s'%(r['fam'],r['cfg'],r['seed'],r['through'])); seen.add(r['name'])
PY
[ -s $D/store/jobs2.txt ] && xargs -P "$(budget)" -L 1 bash $D/probe1.sh < $D/store/jobs2.txt
# E — the stored `crossWater` inputs replayed through both sides' `crossWater`
for m in ma mb; do
  [ -f $D/store/replay-$m.rc ] || ( cd $D/$m/plat && rm -f $D/store/replay-$m.jsonl && OWN_CW=$D/store/cw OWN_OUT=$D/store/replay-$m.jsonl corepack pnpm exec vitest run --maxWorkers=1 $L/test/zz-own/replay.test.ts > $D/store/replay-$m.log 2>&1; echo $? > $D/store/replay-$m.rc )
done
# F — NEAR at full strength in the tree: the enceinte folder and the round's loaned test files; PLAT_SITE_SEEDS=full (the three
#     long files' whole lists, cell by cell), PLAT_FUZZ_RUNS unset. Own jobs.tsv (near.sh's s5-later-rungs filter would run seven
#     commit seeds a second time since line 3).
NEARFILES="$E $G/second-try.test.ts $G/later-gates.test.ts $G/span.test.ts $L/test/pipeline/base/loose.test.ts"
if [ ! -f $D/near/jobs.tsv ]; then
  ( cd $T && find $NEARFILES -name '*.test.ts' | sort -u ) > $D/near/files.own
  python3 - <<'PY'
D='/home/user/maps-scratch/waves/check-M0-c-02/s8/near/'
files=open(D+'files.own').read().split()
s3=[f for f in files if f.endswith('enceinte/s3seeds.test.ts')]; s5=[f for f in files if f.endswith('enceinte/s5seeds.test.ts')]; q=[f for f in files if f.endswith('enceinte/q173sites.test.ts')]
rest=[f for f in files if f not in s3+s5+q]
rows=[]
A=[16, 19, 20, 21, 31, 33, 35, 41, 43, 45, 48, 61, 67, 69, 73, 77, 82, 85, 86, 90, 112, 116, 117, 121, 128, 131, 143, 146, 163, 173, 194, 197]
B=[16, 19, 20, 21, 33, 35, 41, 44, 45, 48, 62, 67, 69, 73, 76, 82, 84, 85, 86, 90, 112, 116, 117, 121, 128, 131, 143, 146, 149, 153, 163, 194]
C=[6, 7, 10, 12, 13, 23, 25, 38, 50, 58, 60, 69, 78, 91, 100, 127, 138, 158, 165, 166, 179, 180, 189, 194, 199]
# s3seeds cell by cell, eight derivations a job (a job about twenty minutes): the cell's title, then the seeds by name
for n,cell,seeds in [('s3-fwall-r60-default','F-WALL — relief-60 default .32 seeds.',A),('s3-fwall-r60-coarse','F-WALL — relief-60 coarse .32 seeds.',B),('s3-edeg-r3000-default','E_DEGENERATE — relief-3000 default .25 seeds.',C),('s3-edeg-r3000-coarse','E_DEGENERATE — relief-3000 coarse .25 seeds.',C),('s3-fwall-r3000-default','F-WALL — relief-3000 default .4 seeds.',[4,49,54,168]),('s3-fwall-r3000-coarse','F-WALL — relief-3000 coarse .4 seeds.',[4,49,54,168]),('s3-fwall-r60-coarse-242','F-WALL — relief-60 coarse .1 seeds.',[242])]:
    for c in range(0,len(seeds),8):
        if s3: rows.append(('%s-%d'%(n,c//8),s3[0],'%s seed (%s):'%(cell,'|'.join(str(x) for x in seeds[c:c+8]))))
for n,t in [('s5-a','RIVER 900 ha / 30 ha walled'),('s5-b','RIVER_BLUEPRINT'),('s5-c','N-33, Q88|Q88: seed 1|the S7 census|the site runs of 2026-12-22'),('s5-d','default .Q202|RIVER from the north'),('s5-e','coarse .Q202')]:
    if s5: rows.append((n,s5[0],t))
for n,t in [('q173-r60','relief-60 (default|coarse) seed'),('q173-r3000-default','relief-3000 default seed'),('q173-r3000-coarse','relief-3000 coarse seed')]:
    if q: rows.append((n,q[0],t))
for i in range(0,len(rest),6): rows.append(('chunk-%03d'%(i//6),' '.join(rest[i:i+6]),''))
open(D+'jobs.tsv','w').write(''.join('%s\t%s\t%s\n'%r for r in rows))
PY
fi
if [ ! -f $D/near/near.rc ]; then ( cd $R && PLAT_SITE_SEEDS=full PLAT_FUZZ_SEED=20261225 bash tools/session/near.sh $T $D/near "$(budget)" $NEARFILES ) > $D/near/near.log 2>&1; echo $? > $D/near/near.rc; fi
# G — the scan tests (they read sources from disk; J812) at 1000, one run
if [ ! -f $D/gates/scantests.rc ]; then ( cd $T && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers="$(budget)" --reporter=default --reporter=json --outputFile=$D/gates/scantests.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' $E | sort | tr '\n' ' ') > $D/gates/scantests.log 2>&1; echo $? > $D/gates/scantests.rc ); fi
# H — RELATED@1000 over the seven changed sources, in chunks of 12 under one seed (PLAT_SITE_SEEDS unset: the reduced cells)
S=$L/src
[ -f $D/related/seed ] || echo 20261225 > $D/related/seed
if [ ! -f $D/related/list.rc ]; then ( cd $T && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --reporter=json --outputFile=$D/related/list.json -t '^__no_such_test__$' $S/enceinte/commit.ts $S/enceinte/strips.ts $S/enceinte/trace.ts $S/enceinte/types.ts $S/enceinte/water.ts $S/growth/boundary.ts $S/pipeline/base.ts > $D/related/list.log 2>&1; echo $? > $D/related/list.rc ); fi
python3 - <<'PY'
import json,os
D='/home/user/maps-scratch/waves/check-M0-c-02/s8/related'
if not os.path.exists(D+'/chunks.txt'):
    r=json.load(open(D+'/list.json'))
    files=sorted({t['name'] for t in r['testResults']})
    open(D+'/files.txt','w').write('\n'.join(files)+'\n')
    with open(D+'/chunks.txt','w') as f:
        for i in range(0,len(files),12): f.write(' '.join(files[i:i+12])+'\n')
PY
i=0
while read -r chunk; do
  n=$(printf 'chunk-%02d' $i); i=$((i+1))
  [ -f $D/related/$n.rc ] && continue
  # shellcheck disable=SC2086
  ( cd $T && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/related/seed) corepack pnpm exec vitest run --passWithNoTests --maxWorkers="$(budget)" --reporter=default --reporter=json --outputFile=$D/related/$n.json $chunk > $D/related/$n.log 2>&1; echo $? > $D/related/$n.rc )
done < $D/related/chunks.txt
# I — the record once more at the end (the tree as the chain left it), and the fold
( cd $T && corepack pnpm landed:verify -- flow-7 --item M0-c-02 ) > $D/gates/verify-end.log 2>&1; echo $? > $D/gates/verify-end.rc
python3 $D/sum.py > $D/summary.txt 2>&1
touch /home/user/maps-scratch/waves/check-M0-c-02/s8/chain.done
