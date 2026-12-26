"""whyuncut.py <file.txt with rungs> … : the reasons of pieces left whole ('court'/'unresolved'), by area"""
import json,sys,collections
C=collections.Counter(); A=collections.Counter()
for p in sys.argv[1:]:
    L=[l for l in open(p) if l.strip()]; t=json.loads(L[-1])
    for d in t['s8']['dis']:
        for u in [r for r in d['rungs'] if r['outcome']=='block' and r['rung'] in('unresolved','d')]:
            w=tuple(sorted({r.get('why') or '-' for r in d['rungs'] if r['face']==u['face'] and r['outcome'] in('refused','none')})); C[w]+=1
print(C)
