echo $$ > /home/user/maps-scratch/waves/check-M0-a-13/s4/chain/chain.pid
# check/M0-a-13-close-s4: the gates on the TREE, re-entrant (a part whose .rc exists is not run again).
C=/home/user/maps-scratch/waves/check-M0-a-13/s4/chain
P=/home/user/maps-architecture/plat
B=/home/user/maps-architecture/tools/test_budget.py
cd "$P" || exit 1
[ -s "$C/seed.txt" ] || python3 -c 'import random; print(random.SystemRandom().randrange(1, 2**31 - 1))' > "$C/seed.txt"
SEED=$(cat "$C/seed.txt")
# 1. NEAR, full strength (PLAT_FUZZ_RUNS unset), the run's own seed printed in the log
if [ ! -e "$C/near.rc" ]; then
  W=$(python3 "$B"); echo "W=$W $(date '+%F %T')" > "$C/near.meta"
  env -u PLAT_FUZZ_RUNS -u PLAT_FUZZ_SEED corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile.json="$C/near.json" packages/kernel/test/warp > "$C/near.log" 2>&1; echo $? > "$C/near.rc"
fi
# 2. the item's folder at Q263's seed, 1 000 cases (LINE 3's evidence: green at that seed)
if [ ! -e "$C/q263seed.rc" ]; then
  W=$(python3 "$B"); echo "W=$W $(date '+%F %T')" > "$C/q263seed.meta"
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=1797976715 corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile.json="$C/q263seed.json" packages/kernel/test/warp > "$C/q263seed.log" 2>&1; echo $? > "$C/q263seed.rc"
fi
# 3. the scan tests of packages/kernel/test (J812) at 1 000
if [ ! -e "$C/scantests.rc" ]; then
  grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test | sort > "$C/scantests.files"
  W=$(python3 "$B"); echo "W=$W seed=$SEED $(date '+%F %T')" > "$C/scantests.meta"
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile.json="$C/scantests.json" $(cat "$C/scantests.files") > "$C/scantests.log" 2>&1; echo $? > "$C/scantests.rc"
fi
# 4. RELATED's own file list (a name filter that matches nothing), split by 12
if [ ! -e "$C/related-list.rc" ]; then
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest related --run --maxWorkers=1 --passWithNoTests --reporter=json --outputFile.json="$C/related-list.json" -t '^__no_such_test__$' packages/kernel/src/warp/warp.ts > "$C/related-list.log" 2>&1; echo $? > "$C/related-list.rc.tmp"
  python3 - "$C" <<'PY'
import json, sys
C = sys.argv[1]
j = json.load(open(C + '/related-list.json'))
names = sorted({t['name'] for t in j['testResults']})
open(C + '/related-files.txt', 'w').write('\n'.join(names) + '\n')
open(C + '/related-count.txt', 'w').write('%d file runs in the JSON, %d distinct files\n' % (len(j['testResults']), len(names)))
n = 0
for i in range(0, len(names), 12):
    n += 1
    open('%s/chunk-%02d.txt' % (C, n), 'w').write('\n'.join(names[i:i + 12]) + '\n')
open(C + '/chunks.txt', 'w').write('%d\n' % n)
PY
  [ -s "$C/chunks.txt" ] && mv "$C/related-list.rc.tmp" "$C/related-list.rc"
fi
# 5. RELATED@1000, chunk by chunk, one recorded seed
N=$(cat "$C/chunks.txt" 2>/dev/null || echo 0)
for i in $(seq -w 1 "$N"); do
  i2=$(printf '%02d' "$((10#$i))")
  [ -e "$C/rel-$i2.rc" ] && continue
  W=$(python3 "$B"); echo "W=$W seed=$SEED $(date '+%F %T')" > "$C/rel-$i2.meta"
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$W --reporter=default --reporter=json --outputFile.json="$C/rel-$i2.json" $(cat "$C/chunk-$i2.txt") > "$C/rel-$i2.log" 2>&1; echo $? > "$C/rel-$i2.rc"
done
touch /home/user/maps-scratch/waves/check-M0-a-13/s4/chain/chain.done
