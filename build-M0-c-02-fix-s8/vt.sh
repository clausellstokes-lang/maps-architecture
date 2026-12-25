#!/bin/bash
# vt.sh <plat dir> <files under test/enceinte or full paths...>  (extra env passes through)
cd "$1"; shift; corepack pnpm exec vitest run --maxWorkers=${W:-1} "$@" 2>&1
