#!/bin/bash
# run.sh <name>: builds and runs a probe in the mirror
B=/home/user/maps-scratch/waves/build-a06s15; cd /home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s15/plat
python3 $B/mk.py $1; : > $B/$1.out
timeout ${2:-230} corepack pnpm exec vitest run --project kernel --maxWorkers=1 --testTimeout=600000 packages/kernel/test/tx/$1.test.ts > $B/$1.log 2>&1; echo "exit $?"; grep -E "Error|✗|FAIL|Tests|expected" $B/$1.log | head; head -c ${3:-9000} $B/$1.out
