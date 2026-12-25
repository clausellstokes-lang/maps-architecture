import json,sys,math
def sd(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
P=lambda q:(q['x'],q['y'])
def dl(p,path,close=False):
    q=[P(x) for x in path]
    if close:q.append(q[0])
    return min(sd(p,a,b) for a,b in zip(q,q[1:]))
r=json.load(open(sys.argv[1])); c=r['corr'][0]
print('chords',[x for x in r['chords'] if not x['frame']])
for x in c['corr']: print('corr',x['i'],x['gate'],'given' if x['given'] else '','n',len(x['path']),'half',x['half'],'at',P(x['at']))
for run in r['loosee'][0]:
    print('RUN',round(run['lengthCm']),len(run['edges']))
    if run['lengthCm']<100: continue
    for e in run['edges']:
        for p in e: p=P(p); print('  ',p,'trace %.0f'%dl(p,c['trace'],True),' '.join('%s#%d:%.1f/%.1f'%(x['gate'],x['i'],dl(p,x['path']),min(dl(p,g,True) for g in x['rings'])) for x in c['corr'] if dl(p,x['path'])<3000))
