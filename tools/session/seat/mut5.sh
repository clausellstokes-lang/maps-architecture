#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/wt-prev/plat
run(){ cd $W; python3 - "$1" "$2" "$3" <<'P'
import sys
p,a,b=sys.argv[1:4]; s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(s.count(a),a); open(p,'w',encoding='utf-8').write(s.replace(a,b))
P
PLAT_FUZZ_RUNS=10 timeout 170 corepack pnpm exec vitest run packages/layout/test/districts/ribbon.test.ts 2>&1 | grep "×\|Tests " | cut -c1-200; cd /home/user/wt-prev; git checkout -q HEAD -- plat/$1; }
D=packages/layout/src/districts
echo M41; run $D/stage.ts "input.features.filter((f) => !inside.includes(f) || placed.dropped.includes(f.id)).map((f) => f.id)" "[...input.features.filter((f) => !inside.includes(f)).map((f) => f.id), ...placed.dropped]"
echo M44; run $D/stage.ts "cells.rate, law.bandHa[0] * HA_CM2, {" "cells.rate, countLaw(g.faces.reduce((q, f, i) => q + (claimable[i] ? f.areaCm2 : 0), 0) / HA_CM2, cells).bandHa[0] * HA_CM2, {"
