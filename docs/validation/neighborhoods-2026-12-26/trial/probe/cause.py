# cause.py <store> <variant>: every quarter inside above top + floor, by what carried it over (the merge log replayed in its own order)
import json,glob,sys,collections
S,V=sys.argv[1:3]; R=[json.load(open(f)) for f in sorted(glob.glob(S+'/*.json'))]
C=collections.Counter(); T=collections.defaultdict(set); law=[]; tw=[]; ex=[]; start=collections.Counter(); above=0
for r in R:
    x=r['vs'][V]; fl,top=[b*1e4 for b in x['band']]; lim=fl+top; nd=x['nd']
    big=[w for w in x['rows'] if not w[6] and w[2]>lim+100]
    land=sum(w[2] for w in x['rows'] if not w[6]); 
    if nd*top<land: law.append(r['name'])
    for w in big:
        m=[q for q in x['merges'] if q[1]==w[0]]; a=w[2]-sum(q[3] for q in m); a0=a; by=None; chain=[]
        for q in m:
            if by is None and a<=lim+100 and a+q[3]>lim+100: by=(q[4] or 'floor')
            a+=q[3]; chain.append((q[4] or 'floor',q[3]))
        kind='one coarse face alone' if w[3]==1 else 'the seed face or the grower itself (over before any merge)' if a0>lim+100 else {'floor':'floor merge, open edge','street':'floor merge, across a street','count':'count step','scrap':'scrap'}[by]
        if a0>top+100: start['grown above the top already']+=1
        C[kind]+=1; T[kind].add(r['name']); 
        if w[2]>2*top: tw.append((r['name'],w[1],w[2]/1e4,w[3],round(top/1e4,1),round(a0/1e4,1),kind,chain))
        rules=collections.Counter(c[0] for c in chain)
    above+=len([w for w in x['rows'] if not w[6] and w[2]>top+100])
print('towns',len(R),'inside above top',above,'above top+floor',sum(C.values()),dict(start))
for k,v in C.most_common(): print(v,'on',len(T[k]),'towns:',k)
print('N_d x top smaller than the land inside:',law)
print('above twice the top',len(tw)); 
for t in tw: print('  ',t)
