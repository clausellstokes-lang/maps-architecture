# run_one.sh <mutant mirror> <id>: one mutant, tier 1 and, where it lives, tier 2; the file restored; <id>.rc 1 killed, 0 lives, 3 broken
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16; R=$1; I=$2
[ -f "$D/mut/$I.rc" ] && exit 0
export PLAT_FUZZ_SEED; PLAT_FUZZ_SEED=$(cat "$D/near/seed")
for f in growth/shared.ts growth/mainRoads.ts growth/boundary.ts enceinte/trace.ts; do cp "$D/mirror/packages/layout/src/$f" "$R/packages/layout/src/$f"; done
python3 "$D/mut/apply.py" "$R" "$I" apply || { echo 4 > "$D/mut/$I.rc"; exit 0; }
cd "$R" || exit 2
rc=0
for tier in t1 t2; do
  files=$(python3 "$D/mut/apply.py" "$R" "$I" $tier)
  # shellcheck disable=SC2086
  bail=""; [ "$tier" = t1 ] && bail="--bail=1"   # tier 1 is the round's own new files, green on the tree: the first red ends it
  corepack pnpm exec vitest run --maxWorkers=1 $bail --reporter=default --reporter=json --outputFile="$D/mut/$I.$tier.json" $files > "$D/mut/$I.$tier.log" 2>&1
  python3 "$D/mut/judge.py" "$D/mut/$I.$tier.json" > "$D/mut/$I.$tier.verdict" 2>&1; rc=$?
  [ "$rc" != 0 ] && break
done
python3 "$D/mut/apply.py" "$R" "$I" restore && echo restored > "$D/mut/$I.restored"
echo $rc > "$D/mut/$I.rc"
