import json,sys,glob,re,os
known={}
for l in open('/home/user/maps-scratch/batch/reds-j3e.txt'):
    if l.startswith('#') or '|' not in l: continue
    p=l.rstrip('\n').split(' | '); known[(p[0].replace('layout/test/',''),p[1])]=p[2]
for f in sys.argv[1:]:
    pass
n=0
for j in sorted(sum([glob.glob(a) for a in sys.argv[1:]],[])):
    r=json.load(open(j))
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed':
                n+=1
                name=t['name'].split('/layout/test/')[-1] if '/layout/test/' in t['name'] else t['name'].split('/packages/')[-1]
                m=re.sub(r'\x1b\[[0-9;]*m','',(a['failureMessages'] or [''])[0]).split('\n')[0]
                k=known.get((name,a['fullName']))
                st='NEW' if k is None else ('same' if k.strip()[:60]==m.strip()[:60] else 'WORDS '+k[:150])
                if st!='same': print(st,'|',name,'|',a['fullName'][:200],'|',m[:200])
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): print('FILE',t['name'])
print('reds',n)
