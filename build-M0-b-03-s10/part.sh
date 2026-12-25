# part.sh <name> <runs or full> <file>
S=/home/user/maps-scratch/waves/build-M0-b-03-s10/parts; cd /home/user/maps-architecture/plat
[ -f $S/$1.rc ] && exit 0
export PLAT_FUZZ_SEED=2026122310; [ $2 = full ] && unset PLAT_FUZZ_RUNS || export PLAT_FUZZ_RUNS=$2
corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile.json=$S/$1.json $3 > $S/$1.log 2>&1; echo $? > $S/$1.rc
