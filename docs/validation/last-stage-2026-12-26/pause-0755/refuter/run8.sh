#!/bin/bash
S=/tmp/claude-0/s/594938299155/scratchpad; W=/home/user/maps-scratch/ref8-wt; export PATH=/root/.local/bin:$PATH PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154
cd $W/plat
go(){ o=$S/r8/$2-$1; [ -s $o.json ] && return; flock $S/lock timeout 1500 corepack pnpm exec vitest run packages/layout/test/growth/s5ab/$1.test.ts --maxWorkers=1 --reporter=json --outputFile=$o.json > $o.log 2>&1; echo "$2 $1 exit $?" >> $S/r8/done.txt; }
FIRST="fork-ends fork-foot on-road off-roads own-vertex later-fork later-roads second-try span later-course far-bank later-bank served one-gate asked-again growth guards later-gates"
ALL=$(ls packages/layout/test/growth/s5ab/*.test.ts | xargs -n1 basename | sed 's/.test.ts//')
for f in $(printf '%s\n' $FIRST $ALL | awk '!x[$0]++'); do go $f new; done
touch $S/r8/phase1
