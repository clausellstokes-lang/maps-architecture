echo $$ > /home/user/maps-scratch/waves/check-M0-e-03/s6/chain.pid
# check/M0-e-03-close-s6 — the re-entrant chain. Every step leaves <name>.log and <name>.rc; a step with its .rc is never run again.
D=/home/user/maps-scratch/waves/check-M0-e-03/s6
TREE=/home/user/maps-architecture/plat
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D TREE
budget() { python3 /home/user/maps-architecture/tools/test_budget.py; }
mkdir -p "$D/store" "$D/chain"
C=$D/chain

# 0. the mutant sweep (started before the chain; re-entrant by its own .rc files, one a mutant)
if [ ! -f "$D/mut/sweep.done" ]; then
  if [ -f "$D/mut/sweep.pid" ] && kill -0 "$(cat "$D/mut/sweep.pid")" 2>/dev/null; then
    while kill -0 "$(cat "$D/mut/sweep.pid")" 2>/dev/null; do sleep 10; done
  fi
  [ -f "$D/mut/sweep.done" ] || bash "$D/mut/sweep.sh" > "$D/mut/sweep2.log" 2>&1
fi

# 1. the hand probes: tree mirror (with LINE 5's), base mirror
if [ ! -f "$C/hand-T.rc" ]; then cd "$D/mT" && HAND_L5=1 HAND_OUT="$C/hand-T.json" corepack pnpm exec vitest run --maxWorkers=1 packages/site/test/zzprobe/zz-hand.test.ts > "$C/hand-T.log" 2>&1; echo $? > "$C/hand-T.rc"; fi
if [ ! -f "$C/hand-B.rc" ]; then cd "$D/mB" && HAND_OUT="$C/hand-B.json" corepack pnpm exec vitest run --maxWorkers=1 packages/site/test/zzprobe/zz-hand.test.ts > "$C/hand-B.log" 2>&1; echo $? > "$C/hand-B.rc"; fi

# 2. the round's neighbours at 10 runs, one seed (the trial's), tree mirror then base mirror
if [ ! -f "$C/near10-T.rc" ]; then cd /home/user/maps-architecture && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh "$D/mT" "$C/near10-T" "$(budget)" packages/site/test/water packages/site/test/hydro packages/layout/test/siting > "$C/near10-T.log" 2>&1; echo $? > "$C/near10-T.rc"; fi
if [ ! -f "$C/near10-B.rc" ]; then cd /home/user/maps-architecture && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh "$D/mB" "$C/near10-B" "$(budget)" packages/site/test/water packages/site/test/hydro packages/layout/test/siting > "$C/near10-B.log" 2>&1; echo $? > "$C/near10-B.rc"; fi

# 3. the scan tests of packages/site/test at 1000, in the tree, one run
if [ ! -f "$C/scan1000.rc" ]; then cd "$TREE" && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers="$(budget)" --reporter=default --reporter=json --outputFile="$C/scan1000.json" packages/site/test/terrain/range.test.ts packages/site/test/water/hardening-s6.test.ts packages/site/test/water/hardening-s7.test.ts packages/site/test/water/one-door.test.ts packages/site/test/water/slow-rings.test.ts packages/site/test/water/stage.test.ts > "$C/scan1000.log" 2>&1; echo $? > "$C/scan1000.rc"; fi

# parts of a census: batches of the budget's size, one process a part, each with its own store, log and exit code
fam_part() { # <mirror letter> <part>
  [ -f "$C/fam-$1-$2.rc" ] && return 0
  cd "$D/m$1" && FAM_OUT="$D/store/fam-$1-$2.jsonl" FAM_PART="$2" FAM_PARTS=3 corepack pnpm exec vitest run --maxWorkers=1 packages/site/test/zzprobe/zz-fam.test.ts > "$C/fam-$1-$2.log" 2>&1; echo $? > "$C/fam-$1-$2.rc"
}
census_part() { # <mirror letter> <part>
  [ -f "$C/census-$1-$2.rc" ] && return 0
  cd "$D/m$1" && CENSUS_OUT="$D/store/census-$1-$2.jsonl" CENSUS_PART="$2" CENSUS_PARTS=6 corepack pnpm exec vitest run --maxWorkers=1 bench/test/site/zz-census.test.ts > "$C/census-$1-$2.log" 2>&1; echo $? > "$C/census-$1-$2.rc"
}
batches() { # <function> <mirror letter> <parts>
  while :; do
    todo=(); for p in $(seq 0 $(($3 - 1))); do
      case $1 in fam_part) f="$C/fam-$2-$p.rc";; *) f="$C/census-$2-$p.rc";; esac
      [ -f "$f" ] || todo+=("$p")
    done
    [ ${#todo[@]} -eq 0 ] && break
    W=$(budget); pids=()
    for p in "${todo[@]:0:$W}"; do "$1" "$2" "$p" & pids+=($!); done
    for q in "${pids[@]}"; do wait "$q"; done
  done
}

# 4. the families, after (tree mirror) and before (base mirror)
batches fam_part T 3
batches fam_part B 3

# 5. the named towns first on the base (the two that move, the six of LINE 4), then the 4 000 rivers after and before
if [ ! -f "$C/named-B.rc" ]; then cd "$D/mB" && CENSUS_OUT="$D/store/named-B.jsonl" CENSUS_ONLY='relief-3000|default|440,relief-3000|default|119,relief-60|coarse|420,relief-60|coarse|946,relief-60|default|184,relief-60|default|982,relief-60|default|639,relief-60|default|409,relief-60|coarse|196,relief-60|default|674' corepack pnpm exec vitest run --maxWorkers=1 bench/test/site/zz-census.test.ts > "$C/named-B.log" 2>&1; echo $? > "$C/named-B.rc"; fi
batches census_part T 6
batches census_part B 6

touch /home/user/maps-scratch/waves/check-M0-e-03/s6/chain.done
