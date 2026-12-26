#!/usr/bin/env bash
# mutq.sh <mirror> <mutant id> ... : each mutant in this mirror, one worker; phase A (the made cases), and phase B (whole towns)
# only where A stays green. <id>.rc = 1 killed, 0 survived; <id>.a.rc / <id>.b.rc the phases' exit codes; a finished one is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s20
MIR=$1; shift
cd "$MIR" || exit 2
for id in "$@"; do
  [ -f "$D/mut/$id.rc" ] && continue
  python3 "$D/mut.py" "$MIR" "$id" restore
  python3 "$D/mut.py" "$MIR" "$id" apply || { echo "apply failed" > "$D/mut/$id.err"; continue; }
  # shellcheck disable=SC2046
  PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 --bail=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.a.json" $(python3 "$D/mut.py" "$MIR" "$id" a) > "$D/mut/$id.a.log" 2>&1
  a=$?; echo $a > "$D/mut/$id.a.rc"
  if [ $a -eq 0 ]; then
    # shellcheck disable=SC2046
    PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 --bail=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.b.json" $(python3 "$D/mut.py" "$MIR" "$id" b) > "$D/mut/$id.b.log" 2>&1
    b=$?; echo $b > "$D/mut/$id.b.rc"
  else b=0; fi
  python3 "$D/mut.py" "$MIR" "$id" restore
  if [ $a -ne 0 ] || [ $b -ne 0 ]; then echo 1 > "$D/mut/$id.rc"; else echo 0 > "$D/mut/$id.rc"; fi
done
