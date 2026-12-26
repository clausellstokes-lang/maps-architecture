#!/usr/bin/env bash
# pool.sh <name>: one worker over nb/jobs.tsv, each job taken once by its lock; its log, JSON report and exit code as near.sh leaves them
O=/home/user/maps-scratch/waves/build-e04s10/nb; cd /home/user/maps-architecture/plat || exit 1
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
cut -f1 $O/jobs.tsv | while read -r n; do
  [ -f "$O/$n.rc" ] && continue
  mkdir "$O/$n.lock" 2>/dev/null || continue
  f=$(awk -F'\t' -v n="$n" '$1==n{print $2}' $O/jobs.tsv)
  # shellcheck disable=SC2086
  corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$O/$n.json" $f > "$O/$n.log" 2>&1 < /dev/null
  echo $? > "$O/$n.rc"
done
