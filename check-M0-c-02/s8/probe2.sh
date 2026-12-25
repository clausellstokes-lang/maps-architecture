#!/usr/bin/env bash
# probe1.sh <mirror> <family,config,seed,through>: one derivation of the own census in mirror D/<mirror>, its record in
# D/store/<mirror>.jsonl, its log and exit code in D/store/runs/. Re-entrant: a job with its .rc is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s8; m=$1; job=$2; n=$m-$(echo "$job" | tr ',' '-')
mkdir -p $D/store/runs2; [ -f $D/store/runs2/$n.rc ] && exit 0
cd $D/$m/plat || exit 2
unset OWN_CW
OWN_JOB=$job OWN_OUT=$D/store/${m}2.jsonl PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zz-own/census2.test.ts > $D/store/runs2/$n.log 2>&1
echo $? > $D/store/runs2/$n.rc
