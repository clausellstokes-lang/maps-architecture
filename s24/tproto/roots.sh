#!/bin/bash
# roots.sh <plat dir before> <plat dir after> <scratch dir> [towns...] : the no-shift proof. Both trees' production bundles run the
# same towns (every stage the base has, S1 to S8; LAST=S5 stops there; two processes); stage roots, records, report and refusal compared. Both trees need their install, no build.
set -e; H=$(cd "$(dirname "$0")" && pwd); A=$(cd $1 && pwd); B=$(cd $2 && pwd); mkdir -p $3; W=$(mktemp -d "$(cd $3 && pwd)/roots-XXXXXX"); shift 3
node $H/build.mjs $A $H/drv.ts $W/before.mjs; node $H/build.mjs $B $H/drv.ts $W/after.mjs
T="${@:-$(for i in 1 2 3 4 5 6 7 8; do echo fusion:$i:test integrated:$i:test; done) $(for i in 1 2 3 4 5 6 7 8 9 10; do echo relief-60:$i:test relief-3000:$i:test; done) fusion:3 integrated:4}"
echo $T | tr ' ' '\n' | grep . > $W/towns
for v in before after; do V=$v W=$W L=${LAST:-S8} xargs -P 2 -n 3 sh -c 'node $W/$V.mjs --last $L "$@" > "$(mktemp "$W/$V-XXXXXX")" 2>&1' _ < $W/towns; cat $W/$v-?????? > $W/$v.jsonl; done
python3 -I - $W <<'P'
import json,sys
rd=lambda f:{r['town']:r for r in (json.loads(l) for l in open(f) if l.startswith('{"town'))}
w=sys.argv[1]; a,b=rd(w+'/before.jsonl'),rd(w+'/after.jsonl'); n=len(open(w+'/towns').read().split()); bad=[t for t in a if t not in b or any(a[t][k]!=b[t][k] for k in('roots','recs','report','failed'))]
print(len(a),'and',len(b),'of',n,'towns run;',len(bad),'differ',bad); sys.exit(0 if len(a)==len(b)==n and not bad else 1)
P
