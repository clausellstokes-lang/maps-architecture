import json,glob,sys,re
# reds.py <dir> : reds beside j3d's list
base={}
for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt'):
    if l.startswith('#') or '|' not in l: continue
    p=[x.strip() for x in l.split(' | ')]; base[(p[0],p[1])]=p
new=[];same=0;seen=set();files=set()
for f in glob.glob(sys.argv[1]+'/*.json'):
    r=json.load(open(f))
    for t in r['testResults']:
        n=t['name'].split('/plat/')[-1]; m=n.replace('packages/','',1); files.add(m)
        if t['status']!='passed' and not t['assertionResults']: print('FILE',n,t.get('message','')[:300])
        for a in t['assertionResults']:
            if a['status']=='failed':
                k=(m,a['fullName']); msg=(a['failureMessages'] or [''])[0].split('\n')[0]
                ks=[b for b in base if b[0]==m and (b[1]==k[1] or b[1][:200]==k[1][:200])]
                if ks: same+=1; seen.add(ks[0]); w=base[ks[0]][2]
                if not ks: new.append((m,k[1],msg))
                elif w[:60]!=msg[:60] : print('WORDS',m,'|',k[1][:120],'|',w[:110],'=>',msg[:110])
print('same',same,'new',len(new))
for n in new: print('NEW',n[0],'|',n[1][:260],'|',n[2][:200])
print('green now:'); [print('  ',b[0],'|',b[1][:140]) for b in base if b[0] in files and b not in seen]
