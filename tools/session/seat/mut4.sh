#!/bin/bash
# four mutants of M0-e-04 S8, one at a time, each against the whole ribbon.test.ts
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/wt-prev/plat
run(){ cd $W; python3 - "$1" "$2" "$3" <<'P'
import sys
p,a,b=sys.argv[1:4]; s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(s.count(a),a); open(p,'w',encoding='utf-8').write(s.replace(a,b))
P
PLAT_FUZZ_RUNS=10 timeout 170 corepack pnpm exec vitest run packages/layout/test/districts/ribbon.test.ts 2>&1 | grep "×\|Tests " | cut -c1-170; cd /home/user/wt-prev; git checkout -q HEAD -- plat/$1; }
D=packages/layout/src/districts
echo M39; run $D/perimeter.ts "if (opts.frame !== undefined && !within(ring, opts.frame)) {" "if (offsetCm > 0 && opts.frame !== undefined && !within(ring, opts.frame)) {"
echo M27d; run $D/grow.ts "if (!plain(d) || isAlone(d)) continue;" "if (!plain(d)) continue;"
echo M27t; run $D/grow.ts "if (isApart(t) || isAlone(t)) continue;" "if (isApart(t)) continue;"
