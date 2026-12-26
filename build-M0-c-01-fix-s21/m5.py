import json,glob,math
W='/home/user/maps-scratch/waves/build-M0-c-01-fix-s21/census/'
def rd(f): return json.loads(open(f).readline())
def m(r):
    G=[g['at'] for g in r['gates']]; c=r['centre']; B=sorted(math.degrees(math.atan2(a[1]-c[1],a[0]-c[0])) for a in G)
    gap=min((B[(i+1)%len(B)]-B[i])%360 for i in range(len(B)))
    return dict(g='%d/%d'%(len(G),r['n']),back=[b[0] for b in r['back'] if b[2]>1],un=len(r['rep']['unserved']),fresh=sum(1 for x in r['rep']['gateRungs'] if x['rung']=='redraw'),apart=round(min(math.dist(a,b) for i,a in enumerate(G) for b in G[:i])/100),gap=round(gap,1),rr=[(x['ordinal'],x['to']==-1) for x in r['rep']['gateRungs'] if x['rung']=='reroute'])
for t in ['a5','b5','c5','d5','e5']:
    print(t)
    for f in sorted(glob.glob(W+t+'/*.json')):
        a=rd(f); b=rd(f.replace('/'+t+'/','/final/'))
        if a.get('d3')!=b.get('d3'): print('  ',f.split('/')[-1][:-5],a.get('thrown'),'\n      ',m(b),'\n      ',m(a))
