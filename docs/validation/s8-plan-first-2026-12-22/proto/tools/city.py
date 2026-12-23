import json,glob,random,sys
base={}
for f in glob.glob('/home/user/maps-scratch/fusrun/*/*.json'):
    d=json.load(open(f))
    for r in d.get('records',[]): base[(r['run'],r['seed'])]=r
prop={}
for f in glob.glob('/home/user/maps-scratch/ey/dcity/*.txt'):
    for l in open(f):
        if l.startswith('{'):
            j=json.loads(l)
            if 'R' in j: prop[(j['run'],j['seed'])]=j
            else: print('FAILED',j)
K=sorted(set(base)&set(prop)); print(len(base),len(prop),'paired',len(K))
def q(v,p): v=sorted(v); return v[min(len(v)-1,int(p*len(v)))]
def rowsB(r):
    a=[x for b in r['bands'].values() for x in b['blockAreasM2']]; c=[x for b in r['bands'].values() for x in b['cutLengthsM']]
    return dict(blocks=r['faces']['blocks'],lanes=r['faces']['cuts'],kerbLaneM=sum(c),u600=sum(x<600 for x in a),u400=sum(x<400 for x in a),nodes=r['junction']['nodes'],four=r['junction']['nodes4'],p5=r['junction']['p5'],med=r['junction']['median'],a5=q(a,.05),a50=q(a,.5),a95=q(a,.95),c50=q(c,.5),cliff=int(r['turns']['cliff']),refused=r['faces']['s8Refused'])
def rowsP(j):
    R=j['R'];a=j['areas'];c=j['cuts']; J=j['junction']
    return dict(blocks=R['blocks'],lanes=R['lanes'],kerbLaneM=sum(c),u600=sum(x<600 for x in a),u400=sum(x<400 for x in a),nodes=J['nodes'],four=J['nodes4'],p5=J['p5'],med=J['median'],a5=q(a,.05),a50=q(a,.5),a95=q(a,.95),c50=q(c,.5),cliff=0,refused=R['refused'])
random.seed(5)
for run in ('fusion','integrated','both'):
    S=[k for k in K if run=='both' or k[0]==run]; B=[rowsB(base[k]) for k in S]; P=[rowsP(prop[k]) for k in S]; n=len(S); print('==',run,n)
    def pr(name,fa):
        x,y=fa(range(n)); bs=[]
        for _ in range(1500):
            I=[random.randrange(n) for _ in range(n)]; u,v=fa(I); bs.append(100*(v-u)/u if u else 0)
        bs.sort(); print(f'{name:14s}{x:12.4f}{y:12.4f}{100*(y-x)/x if x else 0:8.2f}%  [{bs[37]:.2f}, {bs[1462]:.2f}]')
    for k in ('blocks','lanes','kerbLaneM','u600','u400','nodes','four'): pr(k,lambda I,k=k:(sum(B[i][k] for i in I),sum(P[i][k] for i in I)))
    pr('four share',lambda I:(sum(B[i]['four'] for i in I)/sum(B[i]['nodes'] for i in I),sum(P[i]['four'] for i in I)/sum(P[i]['nodes'] for i in I)))
    for k in ('p5','med','a5','a50','a95','c50'): pr('mean '+k,lambda I,k=k:(sum(B[i][k] for i in I)/len(I),sum(P[i][k] for i in I)/len(I)))
    print('refused',sum(b['refused'] for b in B),sum(p['refused'] for p in P))
