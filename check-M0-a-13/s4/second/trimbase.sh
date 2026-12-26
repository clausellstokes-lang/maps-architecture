# check/M0-a-13-close-s4, second sitting: Q296's two trims on the round's BASE warp.ts (mirror), alone, one worker.
S=/home/user/maps-scratch/waves/check-M0-a-13/s4
M=/home/user/maps-scratch/waves/check-M0-a-13/s4/mirror/plat
T=/home/user/maps-architecture/plat
cd "$M" || exit 1
cp "$S/base/plat__packages__kernel__src__warp__warp.ts" "$M/packages/kernel/src/warp/warp.ts"
sha256sum "$M/packages/kernel/src/warp/warp.ts" > "$S/second/trimbase.sha"
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=762572439 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile.json="$S/second/trimbase.json" -t 'the trim on the runs the closing check met' packages/layout/test/growth/s5cd/trim.test.ts > "$S/second/trimbase.log" 2>&1; echo $? > "$S/second/trimbase.rc"
cp "$T/packages/kernel/src/warp/warp.ts" "$M/packages/kernel/src/warp/warp.ts"
cmp "$T/packages/kernel/src/warp/warp.ts" "$M/packages/kernel/src/warp/warp.ts" && echo restored > "$S/second/trimbase.restored"
touch "$S/second/trimbase.done"
