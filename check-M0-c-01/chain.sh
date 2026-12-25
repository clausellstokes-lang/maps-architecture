echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/chain.pid
# chain.sh (re-entrant): the mutant sweep (2 mirrors), the census (store cs/ and own/; one worker, three once the mutants are done),
# the J812 scan tests at 1000 and the checker's own probes bars A-D. Every part leaves its log and its .rc or its record; a second call does what is missing.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01; A=$D/after; P=$D/m3
mkdir -p $A; rm -rf /home/user/maps-scratch/waves/check-M0-c-01/claims; mkdir -p $D/claims
worker() {
  cd $P || return
  local i=0
  while read -r store until fam seeds; do
    i=$((i+1)); mkdir $D/claims/$i 2>/dev/null || continue
    # shellcheck disable=SC2086
    node_modules/.bin/tsx --conditions=plat-source $D/probe/town.mts $P $D/$store $until $fam $seeds >> $D/census.err 2>&1
  done < $D/census.jobs
}
( [ -e $D/mut.done ] || { python3 $D/mutants.py 2 all > $D/mut.log 2>&1; touch $D/mut.done; } ) &
( worker ) &
(
  until [ -e $D/mut.done ]; do sleep 10; done
  cd /home/user/maps-architecture/plat || exit 2
  if [ ! -e $A/scan-tests.rc ]; then
    F=$(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/siting | sort | tr '\n' ' ')
    echo "$F" > $A/scan-tests.files
    PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=21801170 corepack pnpm exec vitest run --maxWorkers=1 $F > $A/scan-tests.log 2>&1; echo $? > $A/scan-tests.rc
  fi
  for p in A D; do [ -e $A/bars-$p.rc ] || { node_modules/.bin/tsx --conditions=plat-source $D/probe/bars.mts /home/user/maps-architecture/plat $p > $A/bars-$p.log 2>&1; echo $? > $A/bars-$p.rc; }; done
  worker
) &
(
  until [ -e $D/mut.done ]; do sleep 10; done
  cd /home/user/maps-architecture/plat || exit 2
  for p in B C; do [ -e $A/bars-$p.rc ] || { node_modules/.bin/tsx --conditions=plat-source $D/probe/bars.mts /home/user/maps-architecture/plat $p > $A/bars-$p.log 2>&1; echo $? > $A/bars-$p.rc; }; done
  worker
) &
wait
touch /home/user/maps-scratch/waves/check-M0-c-01/chain.done
