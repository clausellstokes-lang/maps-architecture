"""python3 moved.py <before> <after>: how far the main roads' places on the map's edge move; matched by place, first and later roads apart, towns with and without a road beside the edge apart"""
import json,math,glob,os,sys
from edge_one import one
R=sys.argv[1:3]
def L(r,t):
    d=json.loads(open(f'{r}/{t}.jsonl').readlines()[-1]); xs=[p[0] for p in d['frame']];ys=[p[1] for p in d['frame']]
    e=lambda z:min(z[0]-min(xs),max(xs)-z[0],z[1]-min(ys),max(ys)-z[1])
    ends=[[],[]]; starts=[]
    for w,x in zip(d['net'],d['netx']):
        if w['c'] not in('primary','through') or len(w['pts'])<2: continue
        o=min((w['pts'][0],w['pts'][-1]),key=e); i=w['pts'][-1] if o is w['pts'][0] else w['pts'][0]
        if e(o)<50: ends[w['s']>1].append(o)
        if w['s']>1 and e(i)<6000 and e(o)<50: starts.append((t,x['id'],w['s'],round(e(i)/100)))
    return d,ends,starts
A={True:[[],[]],False:[[],[]]};C={True:[0,0,0,0],False:[0,0,0,0]};S=[[],[]]
for f in sorted(glob.glob(R[1]+'/*.jsonl')):
    t=os.path.basename(f)[:-6]
    if not os.path.exists(f'{R[0]}/{t}.jsonl'): continue
    a,ea,sa=L(R[0],t);b,eb,sb=L(R[1],t); S[0]+=sa;S[1]+=sb
    x=one(f'{R[0]}/{t}.jsonl')[1]; run=bool(x['beside'] or x['long']); c=C[run]; c[0]+=1
    c[1]+=json.dumps(a['walls'])!=json.dumps(b['walls']); c[2]+=json.dumps([w['pts'] for w in a['net'] if w['c'] not in('primary','through')])!=json.dumps([w['pts'] for w in b['net'] if w['c'] not in('primary','through')]); c[3]+=json.dumps(a['net'])!=json.dumps(b['net'])
    for k in(0,1):
        for p in eb[k]: A[run][k].append(min([math.dist(p,q)/100 for q in ea[k]] or [9e9]))
for run in(True,False):
    print('towns with a road beside the edge before' if run else 'towns without',dict(zip(('towns','walls differ','streets differ','moved'),C[run])))
    for k in(0,1):
        v=sorted(A[run][k]); print('  ','later' if k else 'first','roads',len(v),'end the same',sum(x==0 for x in v),'to 10 m',sum(0<x<=10 for x in v),'10-60',sum(10<x<=60 for x in v),'60-200',sum(60<x<=200 for x in v),'over 200',sum(x>200 for x in v))
print('later roads that start within 60 m of the edge: before',len(S[0]),S[0][:12],'after',len(S[1]),S[1][:12])
