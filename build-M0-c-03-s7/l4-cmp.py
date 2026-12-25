import json,glob,collections,sys
D='/home/user/maps-scratch/waves/build-M0-c-03-s7/'
def load(s):
    r={}
    for f in glob.glob(D+s+'/*/*.json'):
        d=json.load(open(f)); r[(d['family'],d['seed'])]=d
    return r
o,b,t=load('census-tree1'),load('l4-census-before'),load('l4-census-tree')
print('old',len(o),'before',len(b),'tree',len(t))
m=[k for k in b if k in o and (b[k].get('digest'),b[k].get('s3'))!=(o[k].get('digest'),o[k].get('s3'))]; print('before differs from the earlier leg:',len(m),m[:5])
def stat(r,keys):
    fam=collections.defaultdict(collections.Counter); ref=[]
    for k in keys:
        d=r[k]; 
        for c in (fam[k[0]],fam['ALL']):
            c['towns']+=1
            if d.get('details') or d.get('threw') or d.get('bugs'): c['refused']+=1; ref.append(k)
            if 'out' not in d: continue
            c['unserved']+=len(d['unserved']); c['unsmoothed']+=d['unsmoothed']; c['offGate']+=d['offGate']; c['merges']+=d['merges']; c['keptCrossing']+=d['keptCrossing']
            for e in d['out']:
                c['ends']+=1
                if not e['on']: c['notOnBorder']+=1
                if e['inset']!=0: c['short']+=1
                if 'run' in e:
                    if e['run']>15000: c['along150m']+=1
                    c['longest']=max(c['longest'],e['run']); c['lastMax']=max(c['lastMax'],e['last'])
                    if e['last']>6000: c['last>60m']+=1
                    if e['overWater']: c['overWater']+=1
    print('refused',sorted(set(ref)))
    for f,c in sorted(fam.items()): print(' ',f,dict(c))
ks=sorted(set(t)&set(o)); 
if len(sys.argv)>1: print('OLD'); stat(o,ks)
kb=sorted(set(t)&set(b)); print('BEFORE'); stat(b,kb); print('TREE'); stat(t,sorted(t))
ref=b if len(b)>=len(t) else o
print('S3 differs',[k for k in ks if o[k].get('s3')!=t[k].get('s3')])
mv=collections.Counter((k[0],'moved' if ref[k].get('digest')!=t[k].get('digest') else 'same') for k in t if k in ref); print(mv, sum(v for (f,x),v in mv.items() if x=='moved'))
n=0
for k in ks:
    if 'out' not in t[k] or 'out' not in o[k]: continue
    if sorted(t[k]['unserved'])!=sorted(o[k]['unserved']): print('unserved',k,o[k]['unserved'],t[k]['unserved'])
    if t[k]['unsmoothed']>o[k]['unsmoothed']: n+=1
    a={e['id']:e for e in o[k]['out']}
    for e in t[k]['out']:
        if not e['on'] : print('SHORT',k,e['id'],'inset',e['inset'],'was on' if a.get(e['id'],{}).get('on') else 'was short',a.get(e['id'],{}).get('inset'),'water',e.get('overWater'))
print('towns with more unsmoothed',n)
