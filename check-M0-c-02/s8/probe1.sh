#!/usr/bin/env bash
# probe1.sh <mirror> <family,config,seed,through>: one derivation of the own census in mirror D/<mirror>, its record in
# D/store/<mirror>.jsonl, its log and exit code in D/store/runs/. Re-entrant: a job with its .rc is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s8; m=$1; job=$2; n=$m-$(echo "$job" | tr ',' '-')
mkdir -p $D/store/runs; [ -f $D/store/runs/$n.rc ] && exit 0
cd $D/$m/plat || exit 2
if [ "$m" = ma ]; then export OWN_CW=$D/store/cw; fi
OWN_JOB=$job OWN_OUT=$D/store/$m.jsonl PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zz-own/census.test.ts > $D/store/runs/$n.log 2>&1
echo $? > $D/store/runs/$n.rc
