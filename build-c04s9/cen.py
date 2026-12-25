import json,glob,re,os,collections,sys
D='/home/user/maps-scratch/waves/build-c04s9/out/'
vs=sys.argv[1:] or ['b-s5','n1-s5']
fx=['flat','river','r60:default','r60:coarse','r3000:default','r3000:coarse','r60s','flat240','flat300','flat400','river240','river300','river400','river30','river+g','r3000+g','hill200+d','r60+d']
def key(r):
    f,c,s=r['town'].rsplit('-',2); return (f+':'+c if f in('r60','r3000') else f),int(s)
R={v:collections.defaultdict(dict) for v in vs}
for v in vs:
    for f in glob.glob(D+v+'/*.json'):
        r=json.load(open(f)); k,s=key(r); R[v][k][s]=r
common=lambda k:set.intersection(*[set(R[v][k]) for v in vs])
for k in fx:
    C=common(k)
    if not C: continue
    for v in vs:
        T=[R[v][k][s] for s in sorted(C)]; un=collections.Counter(); n=sh=rd=0; ref=[]; tr=[]
        for r in T:
            if not r['ok']: ref.append(f"{r['town'].split('-')[-1]}:{r['why'][8:75]}")
            for s in r.get('stages',[]):
                if s['k']<2: continue
                rd+=s['roads']; sh+=s['short']
                for u in s['unserved']: un[re.sub(r'\(.*','',u)+('('+u.split('(')[1].split(',')[-1] if '(' in u else '')]+=1
                if 'gates' in s and s.get('course') and not s['course']['laid']: tr.append(f"{r['town'].split('-')[-1]}:{s['course']['why'][:90]}")
        print(k,v,len(T),'refused',len(ref),ref,'| roads',rd,'short',sh,'unserved',sum(un.values()),dict(un), '| traced',tr if v[0]!='b' else '')
