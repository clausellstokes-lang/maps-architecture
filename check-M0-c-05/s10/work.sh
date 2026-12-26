#!/usr/bin/env bash
# The checker's work chain (re-entrant: every part keeps its log and exit code): control and base on the pins, NEAR on the base mirror B at
# NEAR's seed, the mutants three at a time in M1..M3, the insertion probe on B and T, the differential fuzz in D.
echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s10/work.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
bash $S/run_mut.sh M1 control base
until [ -e $S/towns.done ] && [ -e $S/gates.done ]; do sleep 5; done
cd /home/user/maps-architecture || exit 2
[ -f $S/nearB.rc ] || { PLAT_FUZZ_SEED=$(cat $S/near/seed) bash tools/session/near.sh $S/B/plat $S/nearB 3 packages/layout/test/growth/s5cd packages/testkit/test/layout/growth-s5cd > $S/nearB.log 2>&1; echo $? > $S/nearB.rc; }
touch $S/nearB.done
bash $S/run_mut.sh M1 m01 m04 m07 m10 m13 m16 m19 m22 m25 m28 m31 &
P1=$!
bash $S/run_mut.sh M2 m02 m05 m08 m11 m14 m17 m20 m23 m26 m29 m32 &
P2=$!
bash $S/run_mut.sh M3 m03 m06 m09 m12 m15 m18 m21 m24 m27 m30 &
P3=$!
wait $P1; wait $P2; wait $P3
touch $S/mut.done
ins1() { local m=$1 s=$2; [ -f "$S/j/ins-$m-$s.rc" ] && return 0; cd "$S/$m/plat/packages/layout" && corepack pnpm exec tsx --conditions=plat-source zzcheck/ins.ts "$s" 20000 > "$S/j/ins-$m-$s.log" 2>&1; echo $? > "$S/j/ins-$m-$s.rc"; }
fz1() { local s=$1; [ -f "$S/j/fuzz-$s.rc" ] && return 0; cd "$S/D/plat/packages/layout" && corepack pnpm exec tsx --conditions=plat-source zzcheck/fuzz.ts "$s" 80000 > "$S/j/fuzz-$s.log" 2>&1; echo $? > "$S/j/fuzz-$s.rc"; }
export -f ins1 fz1; export S
printf '%s\n' 'ins1 T 11' 'ins1 B 11' 'ins1 T 12' 'ins1 B 12' 'ins1 T 13' 'ins1 B 13' 'fz1 101' 'fz1 102' 'fz1 103' 'fz1 104' 'fz1 105' | xargs -P 3 -I{} bash -c '{}'
touch $S/work.done
