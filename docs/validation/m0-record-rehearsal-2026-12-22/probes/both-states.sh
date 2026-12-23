#!/bin/bash
# both-states.sh <plat root of a mirror> <planted record> <out folder> <vitest args…>: the bench project's named files with
# the committed score file at null and with the planted record in its place, one JSON report, one log and one exit code a
# state; then the null bytes again. With quiet-machine.diff applied (patch -p1, in a mirror only) EMU_MAC=1 makes the machine
# the quiet reference Mac; EMU_LOAD=6 EMU_WORKERS=1 besides put a second worker beside the test, as in the tier's own run.
set -u
[ -s "$2" ] || { echo "no planted record at $2"; exit 8; }
W=$(cd "$1" && pwd); REC=$(realpath "$2"); mkdir -p "$3"; OUT=$(cd "$3" && pwd); shift 3
F=$W/bench/src/host/reference-score.json
KEEP=$(mktemp); cp "$F" "$KEEP"; trap 'cp "$KEEP" "$F"' EXIT
cd "$W" || exit 9
for s in null written; do
  if [ $s = null ]; then cp "$KEEP" "$F"; else cp "$REC" "$F"; fi || exit 7
  export PLAT_BENCH_OUT=$OUT/bench-$s; mkdir -p "$PLAT_BENCH_OUT"
  before=$(sha256sum < "$F")
  corepack pnpm exec vitest run --project bench "$@" --reporter=json --reporter=default --outputFile.json="$OUT/$s.json" > "$OUT/$s.log" 2>&1
  echo "$s: exit $?; the file $([ "$before" = "$(sha256sum < "$F")" ] && echo unchanged || echo CHANGED) by the run (sha256 ${before%% *})"
done
