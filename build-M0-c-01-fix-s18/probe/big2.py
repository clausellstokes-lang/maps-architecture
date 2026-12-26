import json,glob,statistics as st
D='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/'
def load(p):
    r={}
    for f in sorted(glob.glob(D+p)):
        for l in open(f): x=json.loads(l); r[json.dumps(x['o'],sort_keys=True)]=x
    return r
b=load('b0/*.jsonl'); n=load('b1/*.jsonl'); n.update(load('b2/*.jsonl'))
fam=lambda o: o['fix']+(' '+str(o['area'])+'ha' if 'area' in o else '')+(' moved '+str(o['widthM']) if 'widthM' in o else '')
F={}
for k,x in n.items():
    y=b[k]; f=F.setdefault(fam(x['o']),dict(n=0,refB=0,refN=0,bank=0,same=0,s4diff=0,bridge=0,unsB=0,unsN=0,near=[],courseN=0,courseB=0,roles={},over=0,shift=[],between=0,later=0))
    f['n']+=1
    if 'threw' in x: print('THREW',k,x['threw'][:300]); continue
    rb=bool(y['bugs']); rn=bool(x['bugs']); f['refB']+=rb; f['refN']+=rn
    if rn: print('REFUSED',k,x['bugs'],'base',y['bugs'],[r['role'] for r in (x.get('river') or {}).get('rivers',[])])
    for r in (x.get('river') or {}).get('rivers',[]): f['roles'][r['role']]=f['roles'].get(r['role'],0)+1
    if 'lineNear' in x:
        f['bank']+=1
        g=(x['river'].get('gates') or {}).get('bridge'); f['bridge']+=g!='none'
        if g!='none':
            sp=[a for a in (x.get('s4') or {}).get('spans',[]) if a[0]=='gate:0/out']
            if not sp or g not in sp[0][1]: print('bridge gate without its span',k,g,sp,(x.get('s4') or {}).get('unserved'),(x.get('s4') or {}).get('rl'))
        if x['lineOver'] or x['wallOver'] or x['farSel'] or x['onQuay'] or x['crossing']: print('LAW',k,{a:x[a] for a in('lineNear','wallNear','lineOver','wallOver','farSel','onQuay','crossing')})
        f['near'].append(x['wallNear']); f['between']+=x['between']; f['later']+=not x['same']
        if x.get('s4') and y.get('s4'): f['unsN']+=len(x['s4']['unserved']); f['unsB']+=len(y['s4']['unserved'])
        if x.get('course') and not x['course']['laid']: f['courseN']+=1; print('no course',k,x['course']['why'],'base',(y.get('course') or {}).get('why'))
        if y.get('course') and not y['course']['laid']: f['courseB']+=1
    else:
        if x.get('d')==y.get('d'): f['same']+=1
        else: f['shift'].append(x['o']['seed'])
        if x.get('s4')!=y.get('s4') and x.get('d')==y.get('d'):
            f['s4diff']+=1; a,c=x['s4'],y['s4']
            print('S4',k,'unserved',c['unserved'],'->',a['unserved'],'| spans', [p for p in c['spans'] if p not in a['spans']],'->',[p for p in a['spans'] if p not in c['spans']])
for k,f in F.items():
    f['near']=(min(f['near']),sorted(f['near'])[len(f['near'])//2]) if f['near'] else None
    print(k,f)
ms=lambda r,s: st.median([x['ms'] for k,x in r.items() if 'ms' in x and s(n[k])])
print('S3 ms median: base/tree, bank',ms(b,lambda x:'lineNear' in x),ms(n,lambda x:'lineNear' in x),'no bank',ms(b,lambda x:'lineNear' not in x),ms(n,lambda x:'lineNear' not in x))
