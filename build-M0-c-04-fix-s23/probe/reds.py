import json,glob,sys,re
O=sys.argv[1]; D='/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/'
known={}
for f in ('reds-j3e.txt','reds-j3f.txt'):
    for l in open(D+f):
        if l.startswith('#'): continue
        p=[x.strip() for x in l.split(' | ')]
        known.setdefault((p[0].split('test/')[-1]),[]).append((f[5:8],p[1],p[2] if len(p)>2 else ''))
new=0;tot=0;ps=0
seen=set()
for f in sorted(glob.glob(O+'/*.json')):
    r=json.load(open(f)); ps+=r['numPassedTests']
    for t in r['testResults']:
        n=t['name'].split('layout/test/')[-1]
        for a in t['assertionResults']:
            if a['status']!='failed': continue
            tot+=1; m=(a['failureMessages'] or [''])[0].split('\n')[0][:230]
            k=[x for x in known.get(n,[]) if x[1].replace(' ','')[:400]==a['fullName'].replace(' ','')[:400]]
            tag=','.join(sorted({x[0] for x in k})) or 'NEW'
            same=any(x[2][:60]==m[:60] for x in k)
            if tag=='NEW' or not same: new+=1; print(('NEW ' if tag=='NEW' else 'WORDS['+tag+'] '),n,'|',a['fullName'],'|',m,'|',[x[2][:120] for x in k][:1])
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): print('FILE',n,t.get('message','')[:200])
print('passed',ps,'red',tot,'to read',new)
