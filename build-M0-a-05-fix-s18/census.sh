#!/bin/bash
# census.sh <base|tree> <plat dir> <parallel>: the census's 32 seeds x 2 projects, per-case logs, one rc per run; re-entrant.
W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s18; SIDE=$1; P=$2; N=$3; OUT=$W/census/$SIDE
one() { s=$1; pr=$2; t=$OUT/$s.$pr; [ -e $t.rc ] && return; rm -f $t.tsv $t.counts.jsonl; cd $P; F=packages/kernel/test/insert/step3-5; files="$F/bfuzz.test.ts $F/fidelity.test.ts"; [ $pr = kernel-tiny ] && files=$F/fidelity.test.ts
 PLAT_FUZZ_SEED=$s PLAT_FUZZ_RUNS=10000 PLAT_FUZZ_CASELOG=$t.tsv PLAT_FUZZ_COUNTS=$t.counts.jsonl corepack pnpm exec vitest run --project $pr --maxWorkers=1 $files > $t.log 2>&1; echo $? > $t.rc; }
export -f one; export OUT P
SEEDS="5101 -5203 5309 -5407 5501 -5623 5701 -5801 5903 -6007 6101 -6203 6301 -6421 6521 -6607 6703 -6803 6907 -7001 7103 -7207 7307 -7411 7507 -7603 7703 -7817 7901 -8009 8101 20261013"
for pr in kernel kernel-tiny; do for s in $SEEDS; do echo "$s $pr"; done; done | xargs -P $N -L1 bash -c 'one "$0" "$1"'
touch $OUT/done
