O=/home/user/maps-scratch/waves/build-M0-c-04-fix-s23/onbase
cd /home/user/maps-scratch/waves/build-M0-c-04-fix-s23/base
T=packages/layout/test/growth
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
one() { corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$O/$1.json" $2 > "$O/$1.log" 2>&1; echo $? > "$O/$1.rc"; }
export -f one; export O
printf '%s\n' "far $T/s5ab/far-bank-towns.test.ts" "growth $T/s5ab/growth.test.ts" "flat $T/s5ab/towns-flat.test.ts" "held $T/s5ab/held.test.ts" "named $T/s5ab/towns-named.test.ts" "shared $T/s5ab/shared-towns.test.ts" "cap $T/s5cd/capacity.test.ts" "ribbon $T/s5cd/ribbon.test.ts" "rim $T/s5cd/rim.test.ts" "seeds $T/s5cd/seeds.test.ts" "trim $T/s5cd/trim.test.ts" "foot $T/s5ab/foot.test.ts" | xargs -P 3 -L 1 bash -c 'one $0 $1'
touch /home/user/maps-scratch/waves/build-M0-c-04-fix-s23/onbase/done
