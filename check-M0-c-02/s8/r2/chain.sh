echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s8/r2/chain.pid
# check/M0-c-02-close-s8, re-entry 1's chain (re-entrant: a step with its .rc is not run again).
# 1 the five RELATED reds that are not on the head's declared list, each file ALONE in the tree, one worker, the same seed and strength;
# 2 the same five files on mb (the tree's tests over HEAD's seven sources = the round's base), as many side by side as the budget prints;
# 3 one BEFORE derivation more for the census (relief-3000 default seed 4 through S5 on mb: the town that counts W_SETBACK_LOOSE);
# 4 s3seeds' whole list (PLAT_SITE_SEEDS=full, PLAT_FUZZ_RUNS unset) cell by cell in the tree: the first chain's 19 jobs matched no
#   case (vitest 5 joins a describe and its test with ' > ' for -t; the filter spanned them with one blank), so they are run here.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s8; O=$D/r2; T=/home/user/maps-architecture/plat; R=/home/user/maps-architecture
L=packages/layout
budget() { python3 $R/tools/test_budget.py; }
run1() { # run1 <dir> <name> <file> : one file, one worker, RELATED's strength and seed
  [ -f $O/$2.rc ] && return 0
  ( cd $1 && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$O/$2.json $3 > $O/$2.log 2>&1; echo $? > $O/$2.rc )
}
s3job() { # s3job <name> <pattern>
  [ -f $O/$1.rc ] && return 0
  ( cd $T && PLAT_SITE_SEEDS=full PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$O/$1.json $L/test/enceinte/s3seeds.test.ts -t "$2" > $O/$1.log 2>&1; echo $? > $O/$1.rc )
}
export -f s3job; export O T L
python3 - <<'PY' > $O/s3jobs.tsv
A=[16, 19, 20, 21, 31, 33, 35, 41, 43, 45, 48, 61, 67, 69, 73, 77, 82, 85, 86, 90, 112, 116, 117, 121, 128, 131, 143, 146, 163, 173, 194, 197]
B=[16, 19, 20, 21, 33, 35, 41, 44, 45, 48, 62, 67, 69, 73, 76, 82, 84, 85, 86, 90, 112, 116, 117, 121, 128, 131, 143, 146, 149, 153, 163, 194]
C=[6, 7, 10, 12, 13, 23, 25, 38, 50, 58, 60, 69, 78, 91, 100, 127, 138, 158, 165, 166, 179, 180, 189, 194, 199]
for n,cell,seeds in [('s3-fwall-r60-coarse-242','F-WALL — relief-60 coarse .1 seeds.',[242]),('s3-fwall-r60-default','F-WALL — relief-60 default .32 seeds.',A),('s3-fwall-r60-coarse','F-WALL — relief-60 coarse .32 seeds.',B),('s3-edeg-r3000-default','E_DEGENERATE — relief-3000 default .25 seeds.',C),('s3-edeg-r3000-coarse','E_DEGENERATE — relief-3000 coarse .25 seeds.',C),('s3-fwall-r3000-default','F-WALL — relief-3000 default .4 seeds.',[4,49,54,168]),('s3-fwall-r3000-coarse','F-WALL — relief-3000 coarse .4 seeds.',[4,49,54,168])]:
    for c in range(0,len(seeds),8):
        print('%s-%d\t%s.* seed (%s):'%(n,c//8,cell,'|'.join(str(x) for x in seeds[c:c+8])))
PY
# the first job alone (it proves the filter), then the rest as many at a time as the budget printed at the start of this part
head -1 $O/s3jobs.tsv | while IFS=$'\t' read -r n p; do s3job "$n" "$p"; done
FILES="drift:bench/test/fusion/drift.test.ts trim:$L/test/growth/s5cd/trim.test.ts run:$L/test/pipeline/base/run.test.ts coverage:packages/testkit/test/ladders/coverage.test.ts rungs8:packages/testkit/test/ladders/rungs-s8.test.ts"
for x in $FILES; do run1 $T alone-${x%%:*} ${x#*:}; done
set -- $FILES
while [ $# -gt 0 ]; do
  n=$(budget); i=0
  while [ $i -lt $n ] && [ $# -gt 0 ]; do run1 $D/mb/plat mb-${1%%:*} ${1#*:} & shift; i=$((i+1)); done
  wait
done
# the census once more on both sides with the committed trace's digest recorded (probe2.sh / census2.test.ts: traceLine read
# before each layStrips call), so that "every trace that moves" is listed from the trace itself and not from the wall's run
cat > $O/jobs3.txt <<'J'
mb r3000,default,4,S5
ma r3000,default,4,S5
mb r3000,default,1,S5
ma r3000,default,1,S5
mb r3000,default,3,S5
ma r3000,default,3,S5
mb r60,default,1,S5
ma r60,default,1,S5
mb r60,coarse,201,S5
ma r60,coarse,201,S5
mb river,default,3,S5
ma river,default,3,S5
mb r3000t,default,2,S5
ma r3000t,default,2,S5
mb r3000t,default,1,S3
ma r3000t,default,1,S3
mb r3000t,default,13,S3
ma r3000t,default,13,S3
mb r3000t,default,33,S3
ma r3000t,default,33,S3
mb river900,default,8,S5
ma river900,default,8,S5
J
xargs -P "$(budget)" -L 1 bash $D/probe2.sh < $O/jobs3.txt
tail -n +2 $O/s3jobs.tsv | tr '\t' '\n' | xargs -d '\n' -n 2 -P "$(budget)" bash -c 's3job "$0" "$1"'
touch /home/user/maps-scratch/waves/check-M0-c-02/s8/r2/chain.done
