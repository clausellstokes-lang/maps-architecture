import re,sys,json,glob
base=set()
for l in open('/home/user/maps-architecture/docs/validation/walls-at-rivers-2026-12-25/reds-after-s14.txt'):
    if l.startswith('#') or l.count('|')<3: continue
    m,f,t=[x.strip() for x in l.split('|')[:3]]; base.add((f,re.sub(r'\s+',' ',t)))
seen=set(); n=0; p=0
for j in sorted(glob.glob(sys.argv[1]+'/*.json')):
    r=json.load(open(j)); p+=r['numPassedTests']
    for t in r['testResults']:
        f='layout'+t['name'].split('/packages/layout')[-1]
        for a in t['assertionResults']:
            if a['status']!='failed': continue
            k=(f,re.sub(r'\s+',' ',a['fullName']).strip()); seen.add(k)
            if k in base: n+=1
            else: print('NEW',k[0],'|',k[1][:230],'|',re.sub(r'\s+',' ',(a['failureMessages'] or [''])[0])[:230])
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): print('FILE',f,str(t.get('message'))[:300])
print('passed',p,'red',len(seen),'of the base',n)
