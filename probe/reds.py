import json,sys,re
reds={}
for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt'):
    if l.startswith('#'): continue
    f,t,m,n=[x.strip() for x in l.rstrip('\n').rsplit(' | ',2)[0].split(' | ',1)]+[x.strip() for x in l.rstrip('\n').rsplit(' | ',2)[1:]]
    reds[(f.split('test/',1)[1],t)]=(m,n)
seen=set()
files=set()
for p in sys.argv[1:]:
    d=json.load(open(p))
    for tr in d['testResults']:
        f=tr['name'].split('/test/',1)[1]; files.add(f)
        dur=(tr['endTime']-tr['startTime'])/1000
        fails=[a for a in tr['assertionResults'] if a['status']=='failed']
        print(f"-- {f} {len(tr['assertionResults'])} tests, {len(fails)} red, {dur:.0f} s", (tr.get('message') or '')[:200] if tr['status']=='failed' and not fails else '')
        for a in fails:
            t=' '.join(a['ancestorTitles']+[a['title']]); m=a['failureMessages'][0].split('\n')[0]
            k=(f,t); seen.add(k)
            if k not in reds: print('   NEW',t,'|',m[:300])
            elif reds[k][0].split(' //')[0][:200]!=m.split(' //')[0][:200]: print('   WORDS',t,'|',m[:300],'| WAS',reds[k][0][:300])
for k in reds:
    if k[0] in files and k not in seen: print('   GREEN NOW',k)
