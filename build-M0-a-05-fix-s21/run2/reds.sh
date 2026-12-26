W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s21
export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225
run() { cd "$1" || return; shift; n=$1; shift; corepack pnpm exec vitest run --maxWorkers=1 "$@" > "${W:?}/run2/$n.log" 2>&1; echo $? > "${W:?}/run2/$n.rc"; }
run /home/user/maps-architecture/plat entry-tree bench/test/ladder-coverage/entry.test.ts
run $W/final buffer-final packages/kernel/test/arr/booleans-buffers/buffer.test.ts
run $W/base buffer-base packages/kernel/test/arr/booleans-buffers/buffer.test.ts
run $W/base q133-base packages/layout/test/districts/q133.test.ts
run $W/base trim-base packages/layout/test/growth/s5cd/trim.test.ts
touch $W/run2/reds.done
