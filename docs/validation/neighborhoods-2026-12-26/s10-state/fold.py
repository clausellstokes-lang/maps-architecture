import json,glob,os
from collections import Counter,defaultdict
S='/home/user/maps-scratch/waves/build-e04s10/census/'; T='/home/user/maps-scratch/waves/trial-e04s10/'
fs=sorted(glob.glob(S+'*.json')); d=lambda x:(x['dig'],x['arena']); c=Counter(); note=defaultdict(list); mv=defaultdict(list); tot=defaultdict(Counter); mx=defaultdict(list); small=[]
for f in fs:
    r=json.load(open(f)); n=r['name']; v=r['vs']; k=os.path.basename(f); fam='all' if os.path.exists(T+'all/'+k) else 'hq'
    if r.get('threw') or r.get('bugs') or 'refusedS6' in r or any('dig' not in x for x in v.values()): note['refused'].append((n,r.get('threw'),r.get('bugs'),r.get('refusedS6'))); continue
    Z,Y,O,O2=v['Z'],v['Y'],v['0'],v["0'"]; c['towns']+=1; c[fam]+=1
    c['two runs one digest']+=d(O)==d(O2)
    p=T+fam+'/'+k
    if os.path.exists(p):
        b=json.load(open(p))['vs']
        for a,x,w in (('Z',Z,'0'),('Y',Y,'I')):
            c[a+(' = trial' if d(b[w])==d(x) else ' DIFFERS')]+=1
            if d(b[w])!=d(x): note[a+' differs from the trial'].append(n)
    else: note['no trial record'].append(n)
    p=T+'past/'+k
    if os.path.exists(p) and os.path.getsize(p):
        b=json.load(open(p))['vs']; c['tree = trial L' if d(b['L'])==d(O) else 'tree DIFFERS from trial L']+=1
    if d(Z)!=d(O): mv['Z to tree'].append(n)
    if d(Z)!=d(Y): mv['Z to Y'].append(n)
    if d(Y)!=d(O): mv['Y to tree'].append(n)
    fault=any(q[3]>1 and q[2]/1e4>sum(Z['band'])-0.006 for q in Z['rows'])
    c['with a fault of LINE 1']+=fault
    if d(Z)!=d(Y) and not fault: note['LINE 1 moves without fault'].append(n)
    if d(Z)==d(Y) and fault: note['fault and unmoved'].append(n)
    for a,x in (('Z',Z),('Y',Y),('tree',O)):
        B=sum(x['band']); t=tot[a]; ins=[q for q in x['rows'] if not q[6]]; out=[q for q in x['rows'] if q[6]]
        for side,qs in (('in',ins),('out',out)):
            ov=[q for q in qs if q[2]/1e4>B+0.006]; t[side]+=len(qs); t[side+' over']+=len(ov); t[side+' over towns']+=bool(ov); t[side+' over, several faces']+=sum(q[3]>1 for q in ov); t[side+' over twice top']+=sum(q[2]/1e4>2*x['band'][1] for q in qs)
            mx[a,side]+= [(q[2]/1e4,n,q[3]) for q in qs]
        t['N_d %+d'%(len(ins)-x['nd'])]+=1; t['unowned']+=x['unowned']; t['split']+=x['split']; t['areaOff']+=x['areaOff']; t['count merges']+=sum(m[4]=='count' for m in x['merges'])
        note[a+' under 1000 m2']+=[(n,q[2],q[1],'out' if q[6] else 'in') for q in x['rows'] if q[2]<1000]
        note[a+' several faces over']+=[(n,q[2],q[3],round(B,2)) for q in x['rows'] if q[3]>1 and q[2]/1e4>B+0.006] if a!='Z' else []
    lz,lt=[min(q[2] for q in x['rows'] if not q[6]) for x in (Z,O)]
    if lt<lz: small.append((n,lz,lt))
    if d(Y)!=d(O):
        a,b=[{q[0]:q for q in x['rows']} for x in (Y,O)]; B=sum(O['band'])*1e4
        note['past the bound'].append((n,[m for m in O['merges'] if m not in Y['merges']],'gone',[m for m in Y['merges'] if m not in O['merges']],'inside %d -> %d N_d %d'%(sum(not q[6] for q in Y['rows']),sum(not q[6] for q in O['rows']),O['nd']),'smallest inside %d -> %d'%tuple(min(q[2] for q in x['rows'] if not q[6]) for x in (Y,O)),[(i,a[i][2],b[i][2],b[i][3],round(b[i][2]-B)) for i in a if i in b and a[i][2]!=b[i][2]]))
    if r.get('warnings'): note['warnings'].append((n,r['warnings']))
print(dict(c)); print({k:len(v) for k,v in mv.items()}); 
for k,v in tot.items(): print(k,dict(sorted(v.items())))
for k,v in sorted(mx.items()): print('largest',k,sorted(v,reverse=True)[:3],'several faces',sorted([q for q in v if q[2]>1],reverse=True)[:2])
print('smallest inside gets smaller',small)
for k,v in note.items(): print('*',k,len(v),*(v if len(v)<30 else v[:5]),sep='\n   ')
