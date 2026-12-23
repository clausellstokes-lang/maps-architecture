import json,glob,collections,sys
p=sys.argv[1]; C=collections.defaultdict(lambda:[0,0,[]])
for f in sorted(glob.glob(f'/home/user/maps-scratch/out/testsC/{p}.*.json')):
    try: d=json.load(open(f))
    except Exception: continue
    for r in d['testResults']:
        n=r['name'].split('/layout/test/')[1]; c=C[n]
        for a in r['assertionResults']:
            c[0]+=1
            if a['status']=='failed': c[1]+=1; c[2].append((a['title'][:110],(a['failureMessages'] or [''])[0].split('\n')[0][:150]))
        if r['status']=='failed' and not c[1]: c[2].append(('FILE',r.get('message','')[:200]))
print('files',len(C),'tests',sum(c[0] for c in C.values()),'red',sum(c[1] for c in C.values()))
for n,c in C.items():
    if c[1] or c[2]:
        print(n,c[1],'of',c[0])
        if '-v' in sys.argv:
            for t in c[2]: print('     ',t[0],'|',t[1])
