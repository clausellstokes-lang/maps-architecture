echo $$ > /home/user/maps-scratch/waves/check-M0-c-03/chain.pid
# chain.sh — check/M0-c-03-close-s8: every long run of the closing check, one after another, re-entrant (a step with its .rc is passed over).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-03
LOADER=/home/user/maps-scratch/waves/check-M0-c-03/tree/plat/node_modules/.pnpm/tsx@4.23.15/node_modules/tsx/dist/loader.mjs
MAIN=ep20:1-60,smallriver:1-100,flat:1-100,river:1-100,r60:1-60,r60c:1-60,r3000:1-40
MORE=ep20:61-300,smallriver:101-300,r3000:41-100,rivert:1-100,r60t:1-60,r3000t:1-100
LATER=r60t:1-60,rivert:1-60,smallriver:1-60,river:1-10,river:21,flat:1-5,r3000t:1-20
budget() { python3 /home/user/maps-architecture/tools/test_budget.py; }
ts() { date '+%Y-%m-%d %H:%M:%S'; }
# count <side> <out name> <list> <expected files> [UPTO]: the managing seat's counter, one process a part, resumable (a town with its file is passed over)
count() {
  [ -f "${D:?}/$2.rc" ] && return 0
  local n; n=$(budget); echo "$(ts) count $1 $2 at $n processes"
  local i
  for ((i = 0; i < n; i++)); do ( cd "${D:?}/run/$1" && UPTO="${5:-S4}" node --max-old-space-size=4000 --conditions=plat-source --import "$LOADER" count.mts "${D:?}/count/$2" "$3" "$i/$n" >> "${D:?}/$2.$i.log" 2>&1 ) & done
  wait
  local have; have=$(find "${D:?}/count/$2" -name '*.json' | wc -l)
  echo "$(ts) count $2: $have of $4 towns" | tee -a "${D:?}/$2.log"
  [ "$have" = "$4" ]; echo $? > "${D:?}/$2.rc"
}
# made <side>: the trial's 6 000 made towns through commitRoutes, three parts side by side
made() {
  [ -f "${D:?}/made-$1.rc" ] && return 0
  echo "$(ts) made $1"
  local k rc=0
  for k in 0 1 2; do : > "${D:?}/made/$1.$k.jsonl"; ( cd "${D:?}/run/$1" && node --max-old-space-size=4000 --conditions=plat-source --import "$LOADER" made.mts $((k * 2000 + 1)) $(((k + 1) * 2000)) "${D:?}/made/$1.$k.jsonl" > "${D:?}/made-$1.$k.log" 2>&1; echo $? > "${D:?}/made-$1.$k.partrc" ) & done
  wait
  for k in 0 1 2; do [ "$(cat "${D:?}/made-$1.$k.partrc")" = 0 ] || rc=1; done
  cat "${D:?}/made/$1.0.jsonl" "${D:?}/made/$1.1.jsonl" "${D:?}/made/$1.2.jsonl" > "${D:?}/made/$1.jsonl"
  echo $rc > "${D:?}/made-$1.rc"
}

# 1. the checker's own probes (pins, the property at 20 000 draws, the fuzz, the two oracles)
if [ ! -f /home/user/maps-scratch/waves/check-M0-c-03/own.rc ]; then
  echo "$(ts) own probes"
  cp /home/user/maps-scratch/waves/check-M0-c-03/probes/own.mts /home/user/maps-scratch/waves/check-M0-c-03/run/tree/own.mts
  ( cd /home/user/maps-scratch/waves/check-M0-c-03/run/tree && timeout 1500 node --max-old-space-size=4000 --conditions=plat-source --import "$LOADER" own.mts 20000 ) > /home/user/maps-scratch/waves/check-M0-c-03/own.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/own.rc
fi
# 2, 3. the count of the 1 280 towns, tree then base
count tree tree-main "$MAIN" 520
count tree tree-more "$MORE" 760
count base base-main "$MAIN" 520
count base base-more "$MORE" 760
# 4. the made towns of row Q324, tree and base
made tree
made base
# 5. the mutants
if [ ! -f /home/user/maps-scratch/waves/check-M0-c-03/mutants.rc ]; then
  echo "$(ts) mutants"
  python3 /home/user/maps-scratch/waves/check-M0-c-03/mut/mutants.py run > /home/user/maps-scratch/waves/check-M0-c-03/mutants.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/mutants.rc
fi
# 6, 7. NEAR at full strength, tree then base, one seed
cd /home/user/maps-architecture
if [ ! -f /home/user/maps-scratch/waves/check-M0-c-03/near-tree.rc ]; then
  echo "$(ts) NEAR tree"
  env -u PLAT_FUZZ_RUNS PLAT_FUZZ_SEED=326566654 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-scratch/waves/check-M0-c-03/tree/plat /home/user/maps-scratch/waves/check-M0-c-03/near-tree "$(budget)" packages/layout/test/backbone > /home/user/maps-scratch/waves/check-M0-c-03/near-tree.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/near-tree.rc
fi
if [ ! -f /home/user/maps-scratch/waves/check-M0-c-03/near-base.rc ]; then
  echo "$(ts) NEAR base"
  env -u PLAT_FUZZ_RUNS PLAT_FUZZ_SEED=326566654 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-scratch/waves/check-M0-c-03/base/plat /home/user/maps-scratch/waves/check-M0-c-03/near-base "$(budget)" packages/layout/test/backbone > /home/user/maps-scratch/waves/check-M0-c-03/near-base.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/near-base.rc
fi
# 8. the five neighbour folders once at 10 runs, at the seed of the managing seat's list of the base's reds
if [ ! -f /home/user/maps-scratch/waves/check-M0-c-03/neigh-tree.rc ]; then
  echo "$(ts) neighbours tree"
  PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-scratch/waves/check-M0-c-03/tree/plat /home/user/maps-scratch/waves/check-M0-c-03/neigh-tree "$(budget)" packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts > /home/user/maps-scratch/waves/check-M0-c-03/neigh-tree.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/neigh-tree.rc
fi
# 9. the files that hold a red not on that list, or with other words, once more on the base
if [ ! -f /home/user/maps-scratch/waves/check-M0-c-03/neigh-base.rc ]; then
  echo "$(ts) neighbours: the reds that are not on the list, on the base"
  python3 /home/user/maps-scratch/waves/check-M0-c-03/reds.py new /home/user/maps-scratch/waves/check-M0-c-03/neigh-tree /home/user/maps-architecture/docs/validation/first-streets-2026-12-26/base-reds-j3d.txt /home/user/maps-scratch/waves/check-M0-c-03/neigh-new-files.txt > /home/user/maps-scratch/waves/check-M0-c-03/neigh-new.txt 2>&1
  if [ -s /home/user/maps-scratch/waves/check-M0-c-03/neigh-new-files.txt ]; then
    # shellcheck disable=SC2046
    PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-scratch/waves/check-M0-c-03/base/plat /home/user/maps-scratch/waves/check-M0-c-03/neigh-base "$(budget)" $(cat /home/user/maps-scratch/waves/check-M0-c-03/neigh-new-files.txt) > /home/user/maps-scratch/waves/check-M0-c-03/neigh-base.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/neigh-base.rc
  else
    echo "no red off the list" > /home/user/maps-scratch/waves/check-M0-c-03/neigh-base.log; echo 0 > /home/user/maps-scratch/waves/check-M0-c-03/neigh-base.rc
  fi
fi
# 10. the later main roads (S5b) of 216 towns, tree then base
count tree s5-tree "$LATER" 216 S5
count base s5-base "$LATER" 216 S5
echo "$(ts) chain done"
touch /home/user/maps-scratch/waves/check-M0-c-03/chain.done
