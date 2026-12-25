#!/bin/bash
# vt.sh <plat test files...>: one worker, short output
cd /home/user/maps-architecture/plat
timeout 235 corepack pnpm exec vitest run --maxWorkers=${W:-1} --silent=false --reporter=verbose "$@" 2>&1 | grep -v '^$' | grep -v 'Transform \|persist transforms\|learn more\|fast-check: PLAT' | cut -c1-${C:-600} | sed -n 2,${N:-120}p
