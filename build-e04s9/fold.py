import json,glob,os,sys
from collections import Counter,defaultdict
S='/home/user/maps-scratch/waves/build-e04s9/census/'; T='/home/user/maps-scratch/waves/trial-e04s9/census2/'
fs=sorted(glob.glob(S+'*.json')); V=['0','A','B','F','D','ABFD']
moved=defaultdict(list); nofault=defaultdict(list); vs=Counter(); fault=Counter(); bad=[]; tot=Counter(); big={v:[] for v in V}; split2={v:0 for v in V}; small={v:[] for v in V}; rowsF=[]; refused=[]; warn=Counter()
def d(x): return (x['dig'],x['arena'])
for f in fs:
    r=json.load(open(f)); n=r['name']; b=json.load(open(T+os.path.basename(f))) if os.path.exists(T+os.path.basename(f)) else None
    if r.get('threw') or r.get('bugs') or not r['vs'] or 'refusedS6' in r: refused.append((n,r.get('bugs'),r.get('threw'),r.get('refusedS6')))
    for v in V:
        x=r['vs'].get(v)
        if x is None or 'dig' not in x: refused.append((n,v,x)); continue
        if b:
            for w in ([v] if v!='ABFD' else []):
                vs[(v,'same' if d(b['vs'][w])==d(x) else 'DIFF')]+=1
                if d(b['vs'][w])!=d(x): bad.append((n,v))
            if v=='ABFD': vs[('ABFD vs ABED','same' if d(b['vs']['ABED'])==d(x) else 'DIFF')]+=1; 
            if v=='ABFD' and d(b['vs']['ABED'])!=d(x): bad.append((n,'ABED'))
        fl,top=x['band']; B=fl+top
        parted=[q for q in x['rings'] if q[0]>1]; split2[v]+=len(parted); tot[v,'rings']+=len(x['rings'])
        over=[q for q in x['rows'] if q[6] and q[2]/1e4>B+0.02]; big[v]+=[(n,q[2]/1e4,round(B,2),q[3]) for q in over]
        ins=[q for q in x['rows'] if not q[6]]; out=[q for q in x['rows'] if q[6]]
        tot[v,'in']+=len(ins); tot[v,'out']+=len(out); tot[v,'nd%+d'%(len(ins)-x['nd'])]+=1
        s=[q for q in ins if q[2]<1000]; small[v]+=[(n,q[2],q[1]) for q in s]
        if x['unowned'] or x['split'] or x['areaOff']: tot[v,'BAD']+=1
        if v!='0' and d(x)!=d(r['vs']['0']): moved[v].append(n)
    x0=r['vs']['0']
    f0={'A':any(q[0]>1 for q in x0['rings']),'B':any(q[6] and q[2]/1e4>x0['band'][0]+x0['band'][1]-0.02 for q in x0['rows']),
        'F':any(s['out'] and 0<s['wall']<=20 and s['raw']!=s['width'] and s['width']>=10 for s in x0['scraps']),'D':any(not q[6] and q[2]<1000 for q in x0['rows'])}
    for v in 'ABFD':
        fault[v]+=f0[v]
        if n in moved[v] and not f0[v]: nofault[v].append(n)
    xi,x1=r['vs']['ABFD'],x0
    if [q[2] for q in xi['rows'] if not q[6]]!=[q[2] for q in r['vs']['D']['rows'] if not q[6]]: tot['inside moved by more than D']+=1
print(len(fs),'towns'); print('against the trial',dict(vs),bad[:20]); print('refused',refused)
print('fault',dict(fault)); print('moved',{k:len(v) for k,v in moved.items()}); print('moved without fault',{k:v for k,v in nofault.items() if v})
print('groups of 2+',split2); print('big outside',{v:(len(big[v]),len({q[0] for q in big[v]}),max([q[1] for q in big[v]] or [0])) for v in V}); print(' left',big['ABFD'])
print('small inside',{v:small[v] for v in V}); print({k:v for k,v in sorted(tot.items(),key=str)}); print('moved F',moved['F'],'D',moved['D'])
