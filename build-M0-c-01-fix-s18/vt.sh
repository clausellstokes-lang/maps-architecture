# vt.sh <name> <workers> <args...>: one vitest run in the tree, its log and done-file
O=/home/user/maps-scratch/waves/build-M0-c-01-fix-s18; n=$1; w=$2; shift 2; cd /home/user/maps-architecture/plat
rm -f "$O/$n.done"
PLAT_FUZZ_RUNS=${RUNS:-10} PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=$w "$@" > "$O/$n.log" 2>&1; echo $? > "$O/$n.rc"; touch "$O/$n.done"
