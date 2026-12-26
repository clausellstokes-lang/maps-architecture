echo $$ > /home/user/maps-scratch/waves/check-M0-a-05/s22/chain.pid
# check/M0-a-05-close-s22: the one chain of the closing check (J714). Every step leaves its log and exit code; a step with an
# exit code is not run again, and the tools behind the long steps skip what they finished (a restart: start this file again).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-a-05/s22
B=/home/user/maps-architecture/tools/test_budget.py
T=packages/kernel/test/insert/step3-5
step() { local n=$1; shift; [ -f "$D/$n.rc" ] && return 0; "$@" > "$D/$n.log" 2>&1; echo $? > "$D/$n.rc"; }
# 1 the mutant sweep (mirrors m1, m2), then the survivors once more: full strength, then wider
step sweep bash "$D/mut/sweep.sh" "$(python3 $B --mutants)"
step survivors bash "$D/survivors.sh"
# 2 the probes in the pristine mirrors: p1 (the checker's family, the kernel against the old way), p2 (LINE 4, base against tree)
p1() { cd "$D/m0/plat" && PROBE_RUNS=1500 PROBE_SEED=5150117 PROBE_OUT="$D/probes/p1.out" corepack pnpm exec vitest run --project kernel --maxWorkers=1 $T/zzProbeS22a.test.ts; }
step probes/p1 p1
p2one() { [ -f "$D/probes/p2-$1.rc" ] && return 0; ( cd "$D/$1/plat" && PROBE_N=4000 PROBE_OUT="$D/probes/p2-$1.out" corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/zzProbeS22b.test.ts > "$D/probes/p2-$1.log" 2>&1 ); echo $? > "$D/probes/p2-$1.rc"; }
export -f p2one
p2() { printf '%s\n' mb m0 | xargs -P 2 -I{} bash -c 'p2one {}'; cat "$D/probes/p2-mb.rc" "$D/probes/p2-m0.rc"; python3 "$D/probes/p2sum.py"; }
step probes/p2 p2
# 3 the round's three new test files at FULL strength at two more seeds of the checker's (mirror m0), side by side
full() { [ -f "$D/probes/full-$1.rc" ] && return 0; ( cd "$D/m0/plat" && PLAT_FUZZ_SEED=$1 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/probes/full-$1.json" packages/kernel/test/insert/step3-5/clearGround.test.ts packages/kernel/test/insert/step3-5/takenBack.test.ts packages/kernel/test/insert/step3-5/gateEnds.test.ts > "$D/probes/full-$1.log" 2>&1 ); echo $? > "$D/probes/full-$1.rc"; }
export -f full
fulls() { printf '%s\n' 88120431 5150117 | xargs -P "$(python3 $B)" -I{} bash -c 'full {}'; cat "$D/probes/full-88120431.rc" "$D/probes/full-5150117.rc"; }
step probes/fulls fulls
# 4 the refusal census: base / tree / gate-off, three seeds, full strength
step census-run bash "$D/census.sh" "$(python3 $B)"
# 5 NEAR at full strength in the TREE (the item's test folders; seed 771204022)
near() { cd /home/user/maps-architecture && PLAT_FUZZ_SEED=771204022 bash tools/session/near.sh /home/user/maps-architecture/plat "$D/near" "$(python3 $B)" packages/kernel/test/insert; }
step near-run near
# 6 pin (v): testkit's agreement test at Q346's seed, 1 000 runs, from plat/ with --project testkit: the TREE, then the base mirror
pinv() { cd "$1" && PLAT_FUZZ_SEED=1798215468 PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --project testkit --maxWorkers=1 packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts; }
step probes/pinv-tree pinv /home/user/maps-architecture/plat
step probes/pinv-base pinv "$D/mb/plat"
# 7 the source-reading tests of packages/kernel/test (J812) at 1000 runs, seed 20261225 (the managing session's numbers)
scan() { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 bash "$D/chunks.sh" "$D/scan" "$D/scan/files" "$(python3 $B)"; }
step scan-run scan
# 8 the bands' ladder, the main ladder's cell at FULL strength in the tree (N-s22-4 says: every network commits, the record's literals red)
ladder() { cd /home/user/maps-architecture/plat && corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/arr/bands/ladderfuzz.test.ts -t 'main ladder at seed 20261112'; }
step ladder ladder
# 9 RELATED@1000 over rewalk.ts, snapRound.ts, insertChain.ts: its own list (related/files, 576 files) in chunks of 12, one seed
related() { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 bash "$D/chunks.sh" "$D/related" "$D/related/files" "$(python3 $B)"; }
step related-run related
touch /home/user/maps-scratch/waves/check-M0-a-05/s22/chain.done
