# report.py <store>...: the bar of S10 over the stores, before ('0', LINES 1 to 4) and after ('I', the bound inside too)
import json,glob,sys,collections
O='/home/user/maps-architecture/docs/validation/neighborhoods-2026-12-26/trial-s10/'
D='/home/user/maps-scratch/waves/trial-e04s10/'; dg=lambda x:(x['dig'],x['arena'])
R=[]; seen=set()
for s in sys.argv[1:]:
    for f in sorted(glob.glob(D+s+'/*.json')):
        r=json.load(open(f))
        if r['name'] in seen: continue
        seen.add(r['name']); r['set']=s; R.append(r)
print('towns',len(R),collections.Counter(r['set'] for r in R)); print('refused',[(r['name'],r.get('threw'),r.get('bugs')) for r in R if not r.get('vs') or r.get('refusedS6') or any('refused' in x for x in r['vs'].values())])
R=[r for r in R if r.get('vs')]
B=lambda x:sum(x['band'])*1e4+100; T=lambda x:x['band'][1]*1e4+100
for v in ('0','I'):
    q=[(r,w) for r in R for w in r['vs'][v]['rows'] if w[2]>B(r['vs'][v])]
    for side,n in ((0,'inside'),(1,'outside')):
        z=[(r,w) for r,w in q if w[6]==side]; tw=[1 for r,w in z if w[2]>2*r['vs'][v]['band'][1]*1e4+100]
        print(v,n,'above top+floor',len(z),'towns',len({r['name'] for r,_ in z}),'more than one face',sum(w[3]>1 for _,w in z),'above twice the top',len(tw))
    print(v,'inside - N_d',dict(collections.Counter(sum(1 for w in r['vs'][v]['rows'] if not w[6])-r['vs'][v]['nd'] for r in R)),'not one piece',sum(r['vs'][v]['split'] for r in R),'unowned',sum(r['vs'][v]['unowned'] for r in R),'areas off',sum(r['vs'][v]['areaOff'] for r in R))
    print(v,'off by more than one:',[(r['name'],sum(1 for w in r['vs'][v]['rows'] if not w[6]),r['vs'][v]['nd']) for r in R if abs(sum(1 for w in r['vs'][v]['rows'] if not w[6])-r['vs'][v]['nd'])>1])
    print(v,'inside remainder/leftover below the floor',sum(1 for r in R for w in r['vs'][v]['rows'] if not w[6] and w[1] in('remainder','leftover') and w[2]<r['vs'][v]['band'][0]*1e4),'under 1000 m2',[(r['name'],w[2]) for r in R for w in r['vs'][v]['rows'] if not w[6] and w[2]<1000])
    print(v,'count-step merges',sum(1 for r in R for m in r['vs'][v]['merges'] if m[4]=='count'))
print('two runs differ',[r['name'] for r in R if dg(r['vs']['I'])!=dg(r['vs']["I'"])])
mv=[r for r in R if dg(r['vs']['0'])!=dg(r['vs']['I'])]; had=lambda r:any(w[2]>B(r['vs']['0']) and w[3]>1 for w in r['vs']['0']['rows'])
print('moved',len(mv),'moved without a quarter of more than one face above the bound',[r['name'] for r in mv if not had(r)],'with one and unmoved',[r['name'] for r in R if had(r) and dg(r['vs']['0'])==dg(r['vs']['I'])])
print('SMALLEST GETS SMALLER')
for r in R:
    I=lambda v:sorted([w for w in r['vs'][v]['rows'] if not w[6]],key=lambda w:w[2]); a,b=I('0'),I('I')
    if b[0][2]<a[0][2]:
        w=b[0]; m=[q for q in r['vs']['0']['merges'] if q[0]==w[0]]; sz={q[0]:(q[2],q[3]) for q in b}
        nb={k:(m1,sz[int(k[1:].split('|')[0])]) for k,m1 in w[10].items() if k[0]=='d' and k[1].isdigit() and int(k[1:].split('|')[0]) in sz}
        print('  ',r['name'],'bound m2',round(B(r['vs']['I'])-100),'least',a[0][2],a[0][1],'->',w[2],w[1],'at',w[4:6],'width',w[8],'merge gone',m,'neighbours (border m, (m2, faces)); |1 a street, |130 the wall',nb,'all',w[10])
o=open(O+'one-face-quarters.tsv','w'); o.write('# every quarter above the band\'s top + floor with the bound inside and LINES 1 to 4: each is ONE coarse face. place: the box round the face, m\ntown\tside\tseed kind\tkind by S6\tha\ttop, ha\ttop + floor, ha\ttimes the top\tx0\ty0\tx1\ty1\tof the last wall\'s land\tstreets that end in it, m\n')
n=collections.Counter()
for r in sorted(R,key=lambda r:r['name']):
    x=r['vs']['I']; kd=dict(map(tuple,x['kinds'])); land=sum(w[2] for w in x['rows'] if not w[6])
    for w in x['rows']:
        if w[2]<=B(x): continue
        q=[q for q in x['bigFaces'] if q['d']==w[0]]; assert w[3]==1 and len(q)==1,(r['name'],w)
        q=q[0]; n['outside' if w[6] else 'inside']+=1; n['twice '+('outside' if w[6] else 'inside')]+=w[2]>2*x['band'][1]*1e4
        o.write('\t'.join(map(str,[r['name'],'outside' if w[6] else 'inside',w[1],kd[w[0]],round(w[2]/1e4,1),x['band'][1],round(sum(x['band']),1),round(w[2]/1e4/x['band'][1],2),*q['box'],'-' if w[6] else '%d %%'%round(100*w[2]/land),q['spurM']]))+'\n')
print('one-face list',dict(n))
tot=collections.Counter()
for r in R:
    a,b=dict(map(tuple,r['vs']['0']['kinds'])),dict(map(tuple,r['vs']['I']['kinds'])); r['kc']=(sum(a[k]!=b[k] for k in a if k in b),len([k for k in a if k in b]),len(b),[(k,a[k],b[k]) for k in a if k in b and a[k]!=b[k]])
ten=['flat 9','flat 21','flat 44 rings=drawn','river 3','river 5','river 7','relief60 26 rings=drawn','relief60 46 rings=drawn','relief3000 1 rings=drawn','relief3000 9']
print('KINDS on ten towns: changed, of those that stand in both'); 
for r in R:
    if r['name'] in ten: print('  ',r['name'],r['kc'])
print('kinds over all',sum(r['kc'][0] for r in R),'of',sum(r['kc'][1] for r in R),'on towns',sum(r['kc'][0]>0 for r in R),'most',max((r['kc'][0],r['name']) for r in R))
