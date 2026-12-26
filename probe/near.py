import json,glob,os
reds={}
for l in open('/home/user/maps-scratch/batch/reds-j3e.txt'):
    if l.startswith('#') or not l.strip(): continue
    a,m,n=l.rstrip('\n').rsplit(' | ',2); f,t=a.split(' | ',1); reds[(f.split('test/',1)[1],t.strip())]=m
base={}
for tr in json.load(open('/home/user/maps-scratch/batch/logs/ladders-base.json'))['testResults']:
    f=tr['name'].split('/test/',1)[1]
    for a in tr['assertionResults']:
        if a['status']=='failed': base[(f,' '.join(a['ancestorTitles']+[a['title']]))]=a['failureMessages'][0].split('\n')[0]
seen={}
for p in glob.glob('/home/user/maps-scratch/batch/near-build-1/*.json'):
    for tr in json.load(open(p))['testResults']:
        f=tr['name'].split('/test/',1)[1]
        for a in tr['assertionResults']:
            if a['status']=='failed': seen[(f,' '.join(a['ancestorTitles']+[a['title']]))]=a['failureMessages'][0].split('\n')[0]
cut=lambda m:m.split(' //')[0].strip()[:160]
for k,m in sorted(seen.items()):
    ref=reds.get(k) or base.get(k)
    print('KNOWN' if ref and cut(ref)==cut(m) else 'WORDS' if ref else 'NEW', k[0], '|', k[1][:120], '|', m[:200] if not(ref and cut(ref)==cut(m)) else '', '| WAS '+ref[:160] if ref and cut(ref)!=cut(m) else '')
