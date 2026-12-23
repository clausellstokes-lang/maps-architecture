#!/usr/bin/env python3
"""gr.py REGEX [-c N] [-i]: search every string of every item; prints id, field, context."""
import json,sys,re
F='/home/user/maps-architecture/docs/build-prep/M1/'
d=json.load(open(F+'M1-work.json'))
a=sys.argv[1:]
N=120; fl=0; pat=None; only=None
while a:
    x=a.pop(0)
    if x=='-c': N=int(a.pop(0))
    elif x=='-i': fl|=re.I
    elif x=='-o': only=set(a.pop(0).split(','))
    else: pat=x
r=re.compile(pat,fl)
def walk(v,path):
    if isinstance(v,str): yield path,v
    elif isinstance(v,list):
        for n,x in enumerate(v): yield from walk(x,f'{path}[{n}]')
    elif isinstance(v,dict):
        for k,x in v.items(): yield from walk(x,f'{path}.{k}')
ids=set();n=0
for i in d['items']:
    if only and i['id'] not in only and i['id'].replace('M1-','') not in only: continue
    for p,s in walk({k:v for k,v in i.items() if k!='id'},''):
        for m in r.finditer(s):
            n+=1; ids.add(i['id'])
            s0=max(0,m.start()-N); e0=min(len(s),m.end()+N)
            print(f"{i['id']}{p}: ...{s[s0:e0]}...".replace('\n',' '))
print('##',n,'hits in',len(ids),'items:',' '.join(sorted(ids)))
