import json,glob,os,sys,collections,re
B='/home/user/maps-scratch/waves/build-c04s10/'
A=sys.argv[1] if len(sys.argv)>1 else 'census-after'
def load(d): 
    o={}
    for p in glob.glob(B+d+'/*.json'):
        try: x=json.load(open(p))
        except Exception: continue
        o[x['name']]=x
    return o
b,a=load('census-base'),load(A)
fam=lambda n: re.sub(r'^(\S+) \d+',r'\1',n)
T=collections.defaultdict(lambda: collections.Counter())
why=collections.defaultdict(lambda: [collections.Counter(),collections.Counter()])
worse=[]; other=[]; ang=[]; frame=[]; wallalong=[0,0,0,0]; dup=[0,0]
for n in sorted(a):
    if n not in b: continue
    f=fam(n); t=T[f]; t['towns']+=1
    for i,x in enumerate((b[n],a[n])):
        if x.get('threw') or x.get('bugs'):
            t['ref'+'ba'[i]]+=1
            if i==1: other.append(('REFUSED',n,x.get('threw') or x['bugs'], 'base', b[n].get('bugs')))
            continue
        for s in x['stages'][1:]:
            for u in s['unserved']: why[f][i][('w' if s['regime']!='ribbon' else 'r')+':'+u[1]+(':'+u[2].split('/')[0] if u[2] else '')]+=1
            k='w' if s['regime']!='ribbon' else 'r'
            t[k+'un'+'ba'[i]]+=len(s['unserved']); t[k+'sh'+'ba'[i]]+=s['short']; t[k+'rd'+'ba'[i]]+=len(s['roads'])
            fr=[r['from'] for r in s['roads']]
            if len(set(fr))<len(fr): dup[i]+=len(fr)-len(set(fr))
            if s['regime']=='ribbon':
                for r in s['roads']:
                    wallalong[i]+=r['besideWallM']; 
                    if r['besideWall60M']>200: wallalong[2+i]+=1
                if i==1:
                    t['forked']+=sum(1 for r in s['roads'] if r['forked']); t['notf']+=sum(1 for r in s['roads'] if not r['forked'])
                    ang+=[r['angle'] for r in s['roads'] if r['forked'] and r['angle'] is not None]
                    if s.get('offFrameM',99)<40 and 'area' not in n: frame.append((n,s['offFrameM'],s['landHa']))
    x,y=b[n],a[n]
    if 'stages' in x and 'stages' in y and not x.get('bugs') and not y.get('bugs'):
        for s,q in zip(x['stages'],y['stages']):
            if s['k']>=2 and s['regime']!='ribbon':
                t['w2']+=1; t['edgemoved']+=s.get('edge')!=q.get('edge'); t['wallmoved']+=s.get('wall')!=q.get('wall')
            if s['k']==1: t['first moved']+=s.get('wall')!=q.get('wall')
            if len(q['unserved'])>len(s['unserved']): worse.append((n,s['k'],len(s['unserved']),len(q['unserved']),q['unserved']))
print(len(a),'towns')
for f,t in sorted(T.items()): print(f.ljust(28),dict(t))
for f,(p,q) in sorted(why.items()): print(f.ljust(28),'base',dict(p),'| after',dict(q))
print('along the wall m base,after; roads >200 m',wallalong,'dup vertices',dup)
ang.sort(); 
if ang: print('angles n',len(ang),'min',ang[0],'p10',ang[len(ang)//10],'med',ang[len(ang)//2],'p90',ang[len(ang)*9//10],'max',ang[-1])
print('at the frame',frame)
for w in worse: print('worse',w)
for o in other: print(o)
