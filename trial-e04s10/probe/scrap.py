import json,glob
D='/home/user/maps-scratch/waves/trial-e04s10/'; dg=lambda x:(x['dig'],x['arena'])
B={}
for s in('all','hq'):
    for f in glob.glob(D+s+'/*.json'):
        r=json.load(open(f)); B[r['name']]=r['vs']['I']
R=[json.load(open(f)) for f in sorted(glob.glob(D+'scrap/*.json'))]
same=moved=0; print('towns run',len(R),'base form = the stored bound',sum(dg(r['vs']['0'])==dg(B[r['name']]) for r in R),'two runs one digest',sum(dg(r['vs']['S'])==dg(r['vs']["S'"]) for r in R))
for r in R:
    a,b=r['vs']['0'],r['vs']['S']; ref={}
    for t in a['trace']: ref[t[0]]=t
    if not ref: assert dg(a)==dg(b),r['name']; same+=1; continue
    moved+=1; lim=round(sum(a['band'])*1e4); I=lambda x:[w for w in x['rows'] if not w[6]]; O=lambda x:[w for w in x['rows'] if w[6]]
    print('##',r['name'],'moved',dg(a)!=dg(b),'bound',lim,'inside',len(I(a)),'->',len(I(b)),'N_d',a['nd'],'outside',len(O(a)),'->',len(O(b)),'least inside',min(w[2] for w in I(a)),'->',min(w[2] for w in I(b)),'least outside',min([w[2] for w in O(a)] or [0]),'->',min([w[2] for w in O(b)] or [0]),'pieces off',b['split'],b['unowned'])
    for t in ref.values(): print('   refused',t[:2],'outside' if t[2] else 'inside','neighbours [id, m, bits, m2, faces]',t[3],'-> went',[m for m in b['merges'] if m[0]==t[0]]+[s for s in b['scraps'] if s not in a['scraps']])
    for w in b['rows']:
        if w[2]>lim+100 and w[3]>1: print('   over the bound with',w[3],'faces:',w[2],w[1],'outside' if w[6] else 'inside','its first face',[q[2] for q in a['rows'] if q[0]==w[0]])
print('no scrap refused, byte-identical',same,'with one refused',moved)
