#!/bin/bash
# run8.sh <a|b>: the made terrains and 24 relief towns with two side rivers, in two processes
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; S=/home/user/maps-scratch/s8; cd $S/$1/plat
v(){ timeout 110 corepack pnpm exec vitest run packages/site/test/hydro/s8.test.ts --maxWorkers=1 2>&1 | grep -E "Tests|Error"; }
(OUT=$S/$1-s.jsonl SMALL=1 v) & (OUT=$S/$1-g.jsonl BIG=12 v) & wait
