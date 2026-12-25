#!/usr/bin/env bash
# mut1.sh <mirror> <id>...: each mutant applied in D/<mirror>/plat, its pin files run at one worker (default run: PLAT_SITE_SEEDS
# and PLAT_FUZZ_RUNS unset, one seed), log, JSON report and exit code in D/mut/, the mirror restored after each. Re-entrant.
# The id BASE runs the union of the pin files on the unmutated mirror; BASE3 line 3's files with PLAT_SITE_SEEDS=full, as line 3's
# mutants run (corner.test.ts's stored input of seed 42 is skipped in the default run).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s8; m=$1; shift
cd $D/$m/plat || exit 2
for id in "$@"; do
  [ -f $D/mut/$id.rc ] && continue
  if [ "$id" = BASE ]; then python3 $D/mutants.py restore $D/$m/plat; files=$(for i in $(python3 $D/mutants.py ids); do python3 $D/mutants.py tests $i; done | tr ' ' '\n' | sort -u | tr '\n' ' ')
  elif [ "$id" = BASE3 ]; then python3 $D/mutants.py restore $D/$m/plat; files=$(python3 $D/mutants.py tests 3a)
  else python3 $D/mutants.py apply $id $D/$m/plat > $D/mut/$id.apply 2>&1 || { echo 97 > $D/mut/$id.rc; continue; }; files=$(python3 $D/mutants.py tests $id); fi
  date +%s > $D/mut/$id.start
  # shellcheck disable=SC2086
  env $(python3 $D/mutants.py env $id) PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/$id.json $files > $D/mut/$id.log 2>&1
  echo $? > $D/mut/$id.rc
  date +%s > $D/mut/$id.end
  python3 $D/mutants.py restore $D/$m/plat
done
