import re,json,glob,sys
B='/home/user/maps-scratch/waves/build-c04s10/'
norm=lambda s: re.sub(r'\s+',' ',s).strip()
base=[]
for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j2.txt'):
    p=l.rstrip('\n').split(' | ')
    if len(p)>=2 and '.test.ts' in p[0]: base.append((p[0].strip(),norm(p[1])))
seen=set(); new=[]; old=0; P=F=0; files=set()
for j in glob.glob(B+sys.argv[1]+'/*.json'):
    r=json.load(open(j)); P+=r['numPassedTests']; F+=r['numFailedTests']
    for t in r['testResults']:
        f=t['name'].split('packages/layout/test/')[-1]; files.add(f)
        for a in t['assertionResults']:
            if a['status']!='failed': continue
            n=norm(a['fullName']); hit=[(b,x) for b,x in base if b==f and (n.startswith(x[:150]) or x.startswith(n[:150]))]
            if hit: old+=1; seen|=set(hit)
            else: new.append((f,n[:230],(a['failureMessages'] or [''])[0].split('\n')[0][:260], re.findall(r'test\.ts:(\d+)',(a['failureMessages'] or [''])[0])[:1]))
print('files',len(files),'passed',P,'failed',F,'in base list',old,'new',len(new))
for x in sorted(new): print(x)
gone=[(b,x) for b,x in base if b in files and (b,x) not in seen]
print('base reds that are green now',len(gone))
for b,x in gone: print('  gone',b,x[:140])
