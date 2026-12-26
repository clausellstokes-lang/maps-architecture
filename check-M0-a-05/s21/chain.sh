echo $$ > /home/user/maps-scratch/waves/check-M0-a-05/s21/chain.pid
# check/M0-a-05-close-s21: the one chain of the closing check (J714). Every step leaves its log and exit code; a step with an
# exit code is not run again, and the tools behind the long steps skip what they finished (a restart: start this file again).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-a-05/s21
B=/home/user/maps-architecture/tools/test_budget.py
step() { local n=$1; shift; [ -f "$D/$n.rc" ] && return 0; "$@" > "$D/$n.log" 2>&1; echo $? > "$D/$n.rc"; }
# 1 the mutant sweep (mirrors m1..m3), then the survivors once more, wider
step sweep bash "$D/mut/sweep.sh" "$(python3 $B --mutants)"
step survivors bash "$D/survivors.sh"
# 2 the probes in the pristine mirror m0: p1 (batch rollback, determinism), the own-point family at full strength at three seeds
p1() { cd "$D/m0/plat" && corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/zzProbeS21.test.ts; }
step probes/p1 p1
own() { [ -f "$D/probes/own-$1.rc" ] && return 0; ( cd "$D/m0/plat" && PLAT_FUZZ_SEED=$1 corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > "$D/probes/own-$1.log" 2>&1 ); echo $? > "$D/probes/own-$1.rc"; }
export -f own; export D
owns() { printf '%s\n' 5150117 88120431 771204019 | xargs -P "$(python3 $B)" -I{} bash -c 'own {}'; cat "$D"/probes/own-*.rc; }
step probes/owns owns
# 3 the refusal census: base / tree / the tree with the write off, three seeds, full strength
step census-run bash "$D/census.sh" "$(python3 $B)"
# 4 NEAR at full strength in the TREE (seed 771204019)
near() { cd /home/user/maps-architecture && PLAT_FUZZ_SEED=771204019 bash tools/session/near.sh /home/user/maps-architecture/plat "$D/near" "$(python3 $B)" packages/kernel/test/insert/step3-5 packages/kernel/test/faces/netRecord.test.ts packages/kernel/test/faces/loadSubdivision.fuzz.test.ts packages/kernel/test/faces/loadSubdivision.test.ts packages/kernel/test/faces/proveSubdivision.test.ts packages/kernel/test/tx/shape.test.ts packages/kernel/test/tx/removals.test.ts; }
step near-run near
# 5 the source-reading tests of packages/kernel/test (J812) at 1000 runs, seed 20261225 (the managing session's numbers)
scan() { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 bash "$D/chunks.sh" "$D/scan" "$D/scan/files" "$(python3 $B)"; }
step scan-run scan
# 6 RELATED@1000 over insertChain.ts, snapRound.ts, stretch.ts: its own list (related/files, 574 files) in chunks of 12, one seed
related() { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 bash "$D/chunks.sh" "$D/related" "$D/related/files" "$(python3 $B)"; }
step related-run related
touch /home/user/maps-scratch/waves/check-M0-a-05/s21/chain.done
