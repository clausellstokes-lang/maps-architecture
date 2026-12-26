#!/bin/bash
# census.sh TREE LABEL MODE JOBS...   JOB = family:seed:runs ; re-entrant, one rc per part; two at a time
TREE=$1; LABEL=$2; MODE=$3; PAR=$4; shift 4
OUT=/home/user/maps-scratch/waves/s23/out
cd "$TREE" || exit 1
run() { IFS=: read -r F S R <<< "$1"; N="$LABEL-$MODE-$F-$S"; [ -e "$OUT/$N.rc" ] && [ "$(cat "$OUT/$N.rc")" = 0 ] && return
 PROBE_MODE=$MODE PROBE_FAMILY=$F PROBE_SEED=$S PROBE_RUNS=$R PROBE_OUT="$OUT/$N.jsonl" corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/arr/bands/zz-census.test.ts > "$OUT/$N.log" 2>&1; echo $? > "$OUT/$N.rc"; }
for j in "$@"; do run "$j" & while [ "$(jobs -rp | wc -l)" -ge "$PAR" ]; do sleep 1; done; done; wait
