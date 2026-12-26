#!/usr/bin/env bash
# run_mut.sh <mirror name> <test files, one quoted word> <suffix> <id>…: each mutant in the mirror, one worker, its log and exit code in D/mut; a finished one is not run again.
D=/home/user/maps-scratch/waves/check-M0-c-04
T=/home/user/maps-architecture/plat
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
m=$1; files=$2; sfx=$3; shift 3
M=$D/$m/plat
for id in "$@"; do
  [ -f "$D/mut/$id$sfx.rc" ] && continue
  cp "$T/packages/layout/src/growth/mainRoads.ts" "$M/packages/layout/src/growth/mainRoads.ts"
  cp "$T/packages/layout/src/growth/capacity.ts" "$M/packages/layout/src/growth/capacity.ts"
  if python3 "$D/mut.py" "$id" "$M" > "$D/mut/$id$sfx.apply" 2>&1; then
    ( cd "$M" && corepack pnpm exec vitest run --maxWorkers=1 --bail=1 $files > "$D/mut/$id$sfx.log" 2>&1; echo $? > "$D/mut/$id$sfx.rc" )
  else echo 99 > "$D/mut/$id$sfx.rc"; fi
  cp "$T/packages/layout/src/growth/mainRoads.ts" "$M/packages/layout/src/growth/mainRoads.ts"
  cp "$T/packages/layout/src/growth/capacity.ts" "$M/packages/layout/src/growth/capacity.ts"
done
