#!/usr/bin/env bash
# mut2.sh <mirror> <mutant id>: phase C of a LINE 3 mutant whose phase B bailed on a red the tree has too (run.test.ts 'flat: the
# stages in §4.1's order'): the whole-town files WITHOUT bail, so that the reds can be compared with the tree's own. <id>.c.rc, <id>.c.json.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s20
MIR=$1; id=$2
cd "$MIR" || exit 2
if [ ! -f "$D/mut/$id.c.rc" ]; then
  python3 "$D/mut.py" "$MIR" "$id" restore
  python3 "$D/mut.py" "$MIR" "$id" apply || { echo "apply failed" > "$D/mut/$id.c.err"; exit 3; }
  PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.c.json" packages/layout/test/districts/outline-towns.test.ts packages/layout/test/enceinte/bend.test.ts packages/layout/test/pipeline/base/run.test.ts packages/layout/test/pipeline/base/outline.test.ts > "$D/mut/$id.c.log" 2>&1
  echo $? > "$D/mut/$id.c.rc"
  python3 "$D/mut.py" "$MIR" "$id" restore
fi
touch "$D/mut/$id.c.done"
