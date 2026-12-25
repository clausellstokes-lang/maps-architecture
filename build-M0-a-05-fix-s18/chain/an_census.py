"""Census base -> tree, per case. Prints: cells per family, every changed line's kind, later chains, unexplained lines (must be none)."""
import os,json,collections,sys
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/census/'
S="5101 -5203 5309 -5407 5501 -5623 5701 -5801 5903 -6007 6101 -6203 6301 -6421 6521 -6607 6703 -6803 6907 -7001 7103 -7207 7307 -7411 7507 -7603 7703 -7817 7901 -8009 8101 20261013".split()
def rd(side,s,p):
    f=f'{W}{side}/{s}.{p}'
    if not(os.path.exists(f+'.rc') and os.path.exists(f+'.tsv')): return None
    d=collections.OrderedDict()
    for l in open(f+'.tsv'):
        v=l.rstrip('\n').split('\t'); d[(v[1],int(v[2]),int(v[3]))]=v[4:]
    return d
def cnt(v): return v[1]!='-' and v[1]!='' 
for p in('kernel','kernel-tiny'):
    cell=collections.defaultdict(dict); kinds=collections.Counter(); bad=[]; named=[]; n=0; miss=[]
    for s in S:
        b,t=rd('base',s,p),rd('tree',s,p)
        if b is None or t is None: miss.append(s); continue
        n+=1; first={}
        for k in sorted(set(b)|set(t)):
            x,y=b.get(k),t.get(k)
            if x==y: continue
            c=k[:2]; tag=f'{s} {k[0]} {k[1]} #{k[2]}'
            if c in first: kinds['later chain of a changed case']+=1; continue
            if x is None or y is None: bad.append((tag,x,y)); continue
            if cnt(x) and y[0]=='ok': kinds['refused -> committed']+=1; first[c]=1; named.append((tag,'COMMIT',x[1],x[3][:90]))
            elif cnt(x) and y[0]=='E_LEVEL': kinds['refused -> E_LEVEL']+=1; first.setdefault(c,1) if False else None; named.append((tag,'E_LEVEL',x[1],x[3][:90]))
            else: bad.append((tag,x,y))
        for side,d in(('base',b),('tree',t)):
            for ln in open(f'{W}{side}/{s}.{p}.counts.jsonl'):
                j=json.loads(ln); cell[(j['property'],s)][side]=j
    print('==',p,'seeds compared',n,'missing',miss); print(dict(kinds),'UNEXPLAINED',len(bad))
    for x in bad[:20]: print('  ??',x)
    fam=collections.defaultdict(lambda:collections.Counter()); rises=[]
    for (f,s),d in sorted(cell.items()):
        a,z=d['base'],d['tree']; grp='31' if s!='20261013' else '20261013'
        if z['counted']>a['counted'] or z['invariant']>a['invariant'] or z['optional']>a['optional']: rises.append((f,s,a['counted'],z['counted']))
        c=fam[(f,grp)]
        for k in('invariant','optional','counted'): c['b_'+k]+=a[k]; c['t_'+k]+=z[k]
        c['cert']+=z.get('certified',0); c['open']+=z.get('open',0); c['uncl']+=len(z['unclassed']); c['tmax']=max(c['tmax'],z['counted']); c['bmax']=max(c['bmax'],a['counted'])
    for k,c in sorted(fam.items()): print(k,dict(c))
    print('cells that rise',rises)
    if '-v' in sys.argv:
        for x in named: print('  ',*x,sep='\t')
    if '-t' in sys.argv:
        for f in('random','constructive','mandatory','fidelity'): print(f,' '.join((lambda z:f"{z['invariant']}+{z['optional']}" if z['optional'] else str(z['invariant']))(cell[(f,s)]['tree']) for s in S if (f,s) in cell))
    for side in('base','tree'):
        z=[json.loads(l) for s in S if os.path.exists(f'{W}{side}/{s}.{p}.fifth.jsonl') for l in open(f'{W}{side}/{s}.{p}.fifth.jsonl')]
        if z: print(side,'fifth-pass runs',len(z),'commits',sum(r['fifthOk'] for r in z),'spend',sum(r['spend'] for r in z),'worst chain',max(r['spend'] for r in z),'gate runs',sum(r['gates'] for r in z),'kept',sum(r['gateOk'] for r in z),'gate spend',sum(r['gateSpend'] for r in z),'worst segment',max(r['gateWorst'] for r in z))
