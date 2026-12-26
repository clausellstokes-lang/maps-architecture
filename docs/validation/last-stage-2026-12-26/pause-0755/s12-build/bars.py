"""bars beside edge.py: the last pieces, their turns, the short ends and their water, S4's unserved parts, the kernel's rows"""
import json,glob,os,math,sys
sys.path.insert(0,'/home/user/maps-scratch/waves/hv')
from edge_one import one
D='/home/user/maps-scratch/waves/build-M0-c-03-s12/r3/'; H='/home/user/maps-scratch/waves/hv/r0/'
def L(f): return json.loads(open(f).readlines()[-1])
def pieces(d):
    xs=[p[0] for p in d['frame']]; ys=[p[1] for p in d['frame']]; e=lambda z:min(z[0]-min(xs),max(xs)-z[0],z[1]-min(ys),max(ys)-z[1])
    out=[]
    for w,x in zip(d['net'],d['netx']):
        if w['c'] not in('primary','through') or len(w['pts'])<2: continue
        for P in(w['pts'],w['pts'][::-1]):
            if e(P[-1])<50: out.append((x['id'],P,e))
    return out
R={}
for n,r in(('base',H),('tree',D)):
    uns=0;log=0;last=[];turn=[];t4=0;fail=0;short=[]
    for f in sorted(glob.glob(D+'*.jsonl')):
        t=os.path.basename(f); d=L(r+t); uns+=d['rep'].get('unserved',0) or 0; log+=bool(d['log']); fail+= 'thrown' in d and bool(d['thrown'])
        for i,P,e in pieces(d):
            # back to the first point 40 m or more inside the end: the way out as it is drawn
            j=len(P)-2
            last.append((math.dist(P[j],P[-1])/100,t[:-6],i))
        short+=[(t[:-6],)+s for s in one(r+t)[1]['short']]
    print(n,'S4 parts unserved',uns,'towns with a log',log,'thrown',fail,'| ends at the edge',len(last),'the longest last piece',sorted(last)[-3:],'| short',short)
W=[]
for f in sorted(glob.glob(D+'*.jsonl.edge')):
    for l in open(f):
        q=json.loads(l)
        if q['e1']=='none': W.append((os.path.basename(f)[:-11],q['at'],q['l0']==q['l1'],q['n'],q['l1'],q['first'],q['near']))
print('courses that end with water on every way',len(W),W)
