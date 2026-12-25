"""pieces.py <raw.json> ...: the land between two walls: per piece hectares, hectares 150 m wide or more, gates of the older and of the later wall; and the main roads at a wall's foot."""
import json,math,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from offgate import inside,dist,places
STEP=2500
def pieces(r,wide=7500):
    if len(r['walls'])<2: return None
    A,B=r['walls'][0]['ring'],r['walls'][1]['ring']; xs=[p[0] for p in B]; ys=[p[1] for p in B]; g={}
    for i in range(int(min(xs)//STEP),int(max(xs)//STEP)+1):
        for j in range(int(min(ys)//STEP),int(max(ys)//STEP)+1):
            p=(i*STEP,j*STEP)
            if inside(p,B) and not inside(p,A): g[(i,j)]=min(dist(p,A),dist(p,B))
    seen={}; out=[]
    for c in g:
        if c in seen: continue
        n=len(out); st=[c]; seen[c]=n; cells=[]
        while st:
            u=st.pop(); cells.append(u)
            for d in((1,0),(-1,0),(0,1),(0,-1)):
                v=(u[0]+d[0],u[1]+d[1])
                if v in g and v not in seen: seen[v]=n; st.append(v)
        core={u for u in cells if g[u]>=wide}; k=wide//STEP+1; ha=STEP*STEP/1e8
        opened=sum(any((u[0]+a,u[1]+b) in core for a in range(-k,k+1) for b in range(-k,k+1) if (a*a+b*b)*STEP*STEP<=wide*wide) for u in cells)
        near=lambda gs:sum(any(((u[0]*STEP-q[0])**2+(u[1]*STEP-q[1])**2)<3600**2 for u in cells) for q in gs)
        if len(cells)*ha>=.3: out.append(dict(ha=round(len(cells)*ha,1),wide=round(opened*ha,1),old=near(r['walls'][0]['gates']),new=near(r['walls'][1]['gates'])))
    return out
def foot(r):
    """metres of main road within 15 m of a wall and more than 60 m from every gate"""
    G=[g for w in r['walls'] for g in w['gates']]; m=0
    for q in r['roads']:
        for a,b in zip(q['pts'],q['pts'][1:]):
            n=max(1,int(math.dist(a,b)//500))
            for s in range(n):
                p=(a[0]+(b[0]-a[0])*(s+.5)/n,a[1]+(b[1]-a[1])*(s+.5)/n)
                if min((math.dist(p,x) for x in G),default=0)>6000 and any(dist(p,w['ring'])<1500 for w in r['walls']): m+=math.dist(a,b)/n
    return round(m/100)
if __name__=='__main__':
    for f in sys.argv[1:]:
        r=json.load(open(f)); print(f.split('/')[-1][:-5],'pieces',pieces(r),'| road at a wall\'s foot m',foot(r),'| off a gate',places(r))
