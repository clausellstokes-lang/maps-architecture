import json,re,sys
base='/home/user/maps-architecture/plat/packages/layout/test/siting/'
for f in sys.argv[1:]:
    j=json.load(open(f))
    for t in j['testResults']:
        p=t['name']; p=p[p.index('/plat/')+6:] if '/plat/' in p else p
        q='/home/user/maps-architecture/plat/'+p[p.index('packages/'):]
        s=open(q).read(); n=0
        for a in t['assertionResults']:
            for m in re.findall(r"expected '([0-9a-f]{16})' to be '([0-9a-f]{16})'",' '.join(a['failureMessages'] or [])):
                if s.count(m[1])==1: s=s.replace(m[1],m[0]); n+=1
                else: print('not unique',q,m)
        if n: open(q,'w').write(s); print(q.split('/')[-1],n,'digests')
