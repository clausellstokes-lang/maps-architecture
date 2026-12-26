#!/bin/bash
# go.sh <worktree> : records of the seam, then build, tests of tables and registry, lint, verify and scan; codes in cells3/<name>/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; W=${1:?worktree}; O=/home/user/maps-scratch/cells3/$(basename "$W"); mkdir -p "$O"; cd "$W/plat" || exit 1
for i in M0-d-01 M0-s-02; do corepack pnpm landed -- $i --lane session/wall-group-9 --wave flow-7 > "$O/landed-$i.log" 2>&1; echo "$i $?"; done
corepack pnpm build > "$O/build.log" 2>&1; echo "build $?"
(corepack pnpm landed:verify -- flow-7 > "$O/verify.log" 2>&1; echo "verify $?"; tail -1 "$O/verify.log" | cut -c1-200) &
(corepack pnpm scan > "$O/scan.log" 2>&1; echo "scan $?"; tail -2 "$O/scan.log" | cut -c1-160) &
wait
corepack pnpm exec vitest run --maxWorkers=2 packages/kernel/test/rng packages/tables/test > "$O/t.log" 2>&1; echo "tests $?"; tail -6 "$O/t.log" | cut -c1-160
corepack pnpm lint > "$O/lint.log" 2>&1; echo "lint $?"; tail -3 "$O/lint.log" | cut -c1-200
