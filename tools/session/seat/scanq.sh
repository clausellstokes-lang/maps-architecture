#!/usr/bin/env bash
# scanq.sh <file> … : the content scan over texts of this repository's docs, silently (counts, check, file and line only)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=/home/user/maps-scratch/mirror-ct/plat; mkdir -p $M/packages/model/src/zz
python3 - "$@" <<'P'
import sys,json
out=[];idx=[]
for f in sys.argv[1:]:
    for k,l in enumerate(open(f,encoding='utf-8'),1):
        l=l.rstrip('\n').replace('*/','* /')
        for i in range(0,max(len(l),1),2000): out.append('// '+l[i:i+2000]); idx.append((f,k))
open('/home/user/maps-scratch/mirror-ct/plat/packages/model/src/zz/answer.ts','w',encoding='utf-8').write('\n'.join(out)+'\n'); json.dump(idx,open('/tmp/zz-idx.json','w'))
P
(cd $M && corepack pnpm scan >/dev/null 2>&1)
python3 - <<'P'
import json
d=json.load(open('/tmp/plat-bench/scan-report.json')); idx=json.load(open('/tmp/zz-idx.json'))
def walk(o):
    if isinstance(o,dict):
        if 'src/zz' in str(o.get('file','')): yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o,list):
        for v in o: yield from walk(v)
h=[x for x in walk(d) if 'line' in x]
print('hits',len(h)); 
for x in h: print(x.get('check'),*idx[x['line']-1])
P
rm -rf $M/packages/model/src/zz
