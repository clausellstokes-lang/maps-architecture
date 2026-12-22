#!/bin/bash
# cmp.sh <bundle> [towns...] : the towns run 3 at a time, roots / records / report compared with the reference file logs/ref.jsonl
cd /home/user/maps-scratch/fa; B=$1; shift; rm -rf cmpout; mkdir -p cmpout
T="${@:-fusion:3 integrated:4 $(for i in 1 2 3 4 5 6 7 8; do echo fusion:$i:test integrated:$i:test; done)}"
echo $T | tr ' ' '\n' | xargs -P 3 -n 5 sh -c 'node '$B' "$@" > cmpout/$$.jsonl 2>&1' _
cat cmpout/*.jsonl > cmpout/all; python3 - <<'P'
import json
def rd(f):
    d={}
    for l in open(f):
        if l.startswith('{"town'):
            r=json.loads(l); d[r['town']]=r
        else: print('??',l[:200].rstrip())
    return d
ref=rd('/home/user/maps-scratch/fa/logs/ref.jsonl'); new=rd('/home/user/maps-scratch/fa/cmpout/all'); bad=0
for t,r in new.items():
    if t not in ref: print('no ref',t); continue
    q=ref[t]; d=[k for k in ('roots','recs','report','failed') if q[k]!=r[k]]
    if d: bad+=1; print('DIFF',t,d,[k for k in q['recs'] if q['recs'][k]!=r['recs'].get(k)],[k for k in q['roots'] if q['roots'][k]!=r['roots'].get(k)],r['failed'][:200])
print(len(new),'towns,',bad,'differ')
P
