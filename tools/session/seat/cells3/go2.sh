#!/bin/bash
# go2.sh <worktree> : records, then verify, scan, tests and lint again (no build)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; W=${1:?worktree}; O=/home/user/maps-scratch/cells3/$(basename "$W"); mkdir -p "$O"; cd "$W/plat" || exit 1
cp /home/user/maps-scratch/cells3/allow.mts packages/testkit/zz-allow.mts && (cd packages/testkit && node --conditions=plat-source --import tsx zz-allow.mts "$W/plat" write 2>&1 | cut -c1-200); rm -f packages/testkit/zz-allow.mts
for i in M0-d-01 M0-s-02 M0-k-07; do corepack pnpm landed -- $i --lane session/wall-group-9 --wave flow-7 > "$O/landed-$i.log" 2>&1; echo "$i $?"; done
(corepack pnpm landed:verify -- flow-7 > "$O/verify.log" 2>&1; echo "verify $? $(tail -1 "$O/verify.log" | cut -c1-120)") &
(corepack pnpm scan > "$O/scan.log" 2>&1; echo "scan $? $(grep -c unreviewed "$O/scan.log") $(grep unreviewed "$O/scan.log" | head -3 | cut -c1-140)") &
(corepack pnpm exec vitest run --maxWorkers=2 packages/kernel/test/rng packages/tables/test > "$O/t.log" 2>&1; echo "tests $? $(grep "Tests " "$O/t.log" | cut -c1-80)") &
wait
corepack pnpm lint > "$O/lint.log" 2>&1; echo "lint $? $(grep -i "FAIL" "$O/lint.log" | head -3 | cut -c1-160)"
