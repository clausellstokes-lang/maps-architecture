import json,glob,os,sys
from collections import Counter
A,B=sys.argv[1],sys.argv[2]; c=Counter(); warn=[]; W='/home/user/maps-scratch/'; T=Counter(); per=Counter()
for f in sorted(glob.glob(W+B+'/*.json')):
    g=f.replace('/'+B+'/','/'+A+'/')
    p=json.load(open(f)); n=os.path.basename(f)[:-5]
    if not os.path.exists(g):
        if p['bugs']: print(n,'NO BASE; bug',p.get('refs'))
        continue
    a=json.load(open(g)); c['towns']+=1; c['same root']+=a['root']==p['root']
    if [x['stage'] for x in a['bugs']]!=[x['stage'] for x in p['bugs']]: print(n,'bugs',[x['stage'] for x in a['bugs']],'->',[x['stage'] for x in p['bugs']],str(p.get('refs'))[:330])
    w=[(s['name'],s.get('warnings'),t.get('warnings')) for s,t in zip(a['stages'],p['stages']) if s.get('warnings')!=t.get('warnings')]
    if w: warn.append((n,w))
    c['first '+str(next((x[0] for x,y in zip(a['stageRoots'],p['stageRoots']) if x!=y),None))]+=1
    ia,ip=a.get('ic'),p.get('ic')
    if ia and ip:
        for k in set(ia)|set(ip):
            if '/ok' not in k: T[('base',k)]+=ia.get(k,0); T[('new',k)]+=ip.get(k,0)
print(dict(c)); print('warnings changed',len(warn),warn[:4]); 
for k in sorted(T): print(k,T[k])
