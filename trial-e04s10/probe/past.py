# past.py [store]: the last way past the bound ('L' the ruled form, 'S' the rejected one) against the bound alone ('0')
import json,glob,sys
D='/home/user/maps-scratch/waves/trial-e04s10/'; dg=lambda x:(x['dig'],x['arena']); B={}
for s in('all','hq'):
    for f in glob.glob(D+s+'/*.json'):
        r=json.load(open(f)); B[r['name']]=r['vs']['I']
R=[json.load(open(f)) for f in sorted(glob.glob(D+(sys.argv[1] if len(sys.argv)>1 else 'past')+'/*.json'))]
print('towns',len(R),'refused',[r['name'] for r in R if not r.get('vs') or r.get('bugs') or any('refused' in x for x in r['vs'].values())],"'0' is the stored bound alone",sum(dg(r['vs']['0'])==dg(B[r['name']]) for r in R),'two runs one digest',sum(dg(r['vs']['L'])==dg(r['vs']["L'"]) for r in R))
I=lambda x:[w for w in x['rows'] if not w[6]]; O=lambda x:[w for w in x['rows'] if w[6]]
for v in 'LS':
    print('=====',v,'moved',[r['name'] for r in R if dg(r['vs']['0'])!=dg(r['vs'][v])])
    n=0
    for r in R:
        a,b=r['vs']['0'],r['vs'][v]; lim=round(sum(a['band'])*1e4)
        if dg(a)==dg(b): continue
        A={w[0]:w for w in a['rows']}; Z={w[0]:w for w in b['rows']}; new=[m for m in b['merges'] if m not in a['merges']]; gone=[m for m in a['merges'] if m not in b['merges']]
        kb=dict(map(tuple,b['kinds'])); ka=dict(map(tuple,a['kinds']))
        print('##',r['name'],'bound m2',lim,'inside',len(I(a)),'->',len(I(b)),'N_d',a['nd'],'outside',len(O(a)),'->',len(O(b)),'least inside',min(w[2] for w in I(a)),'->',min(w[2] for w in I(b)),'pieces',b['split'],'unowned',b['unowned'])
        other=set(A)^set(Z)-{m[0] for m in new}
        ch=[(k,A[k][2],Z[k][2]) for k in A if k in Z and (A[k][2],A[k][3])!=(Z[k][2],Z[k][3])]
        for m in new: print('   goes',m,'at',A[m[0]][4:6],'width',A[m[0]][8],'its borders',A[m[0]][10],'into',A.get(m[1],[None]*4)[1:4],'at',A.get(m[1],[0]*6)[4:6],'->',Z[m[1]][2:4],'over top+floor by',Z[m[1]][2]-lim,'where it was over by',A[m[1]][2]-lim if m[1] in A else None)
        clean=set(A)-set(Z)=={m[0] for m in new} and not set(Z)-set(A) and not gone and {c[0] for c in ch}=={m[1] for m in new} and a['scraps']==b['scraps']
        print('   ONLY BY ITS SCRAP' if clean else '   MOVES IN ANOTHER WAY',ch,'merges gone',gone,'kinds changed',[(k,ka[k],kb[k]) for k in ka if k in kb and ka[k]!=kb[k]]); n+=1
print('over the bound with more than one face under L',[(r['name'],w[2],w[3]) for r in R for w in r['vs']['L']['rows'] if w[2]>sum(r['vs']['L']['band'])*1e4+100 and w[3]>1])
print('refused by the bound (trace of the bound alone): name, order, m2, outside, isScrap, plain, taken by L')
for r in R:
    for t in {t[0]:t for t in r['vs']['0']['trace']}.values():
        A={w[0] for w in r['vs']['0']['rows']}
        print('   ',r['name'],t[:5],'stands under the bound' if t[0] in A else 'goes later or to a strip','neighbours',t[5],'L:',[m for m in r['vs']['L']['merges'] if m[0]==t[0]])
