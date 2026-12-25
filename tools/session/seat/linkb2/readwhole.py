import json,glob,sys,collections
def area(r): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2)
def rings(k): return [] if not k or not k[0] else (k if isinstance(k[0][0],list) else [k])
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    d=json.loads(open(f).readlines()[-1]); n=f.split('/')[-1][:-6]
    if d.get('thrown') or not d.get('s8'): print(n,'NO S8',d.get('thrown','')[:120],d.get('log')); continue
    s=d['s8']; un=[b for b in s['blocks'] if b['how']=='unresolved']; nk=[b for b in s['blocks'] if not rings(b['kerb'])]
    A=[area(rings(b['kerb'])[0])/1e4 for b in s['blocks'] if rings(b['kerb'])]
    print(n,'S8',round(d['ms'].get('S8',0)/1000,1),'s blocks',len(s['blocks']),'uncut',[round(area(rings(b['kerb'])[0])/1e4) for b in un if rings(b['kerb'])],'without a road edge',len(nk),'over 7000 m2',sum(a>7000 for a in A),'largest',round(max(A)),'refused',s['refused'],'log',d['log'][:2])
