import json,glob,sys,os,math,re
from collections import Counter,defaultdict
K='/home/user/maps-scratch/'; A,B=sys.argv[1:3]
def dist(p,R):
    m=1e18
    for i in range(len(R)):
        a=R[i];b=R[(i+1)%len(R)];dx=b[0]-a[0];dy=b[1]-a[1];l=dx*dx+dy*dy;t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));q=(p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2
        if q<m:m=q
    return math.sqrt(m)
def hd(a,b): return max([dist(p,b) for p in a]+[dist(p,a) for p in b])
def cls(k):
    if re.search(r's3\.commit/traced/line',k): return 'wall 1'
    if re.search(r'growth.*trace/traced/line',k): return 'wall 2+'
    if 'strips/lines' in k: return None
    if re.search(r'spines|roads',k): return 'main ways'
    if re.search(r'water|bodies|reach',k): return 'water'
    if 'perimeter' in k: return 'S6 perimeter'
    return None
first=Counter(); D=defaultdict(list); ms=defaultdict(lambda:[0,0]); n=0; bug=[]; st=defaultdict(lambda:[0,0])
for f in sorted(glob.glob(K+B+'/*.json')):
    g=f.replace('/'+B+'/','/'+A+'/')
    if not os.path.exists(g): continue
    a=json.load(open(g)); b=json.load(open(f)); n+=1; m=next((x[0] for x,y in zip(a['roots'],b['roots']) if x!=y),None); first[m]+=1
    if a['refs']!=b['refs']: bug.append((os.path.basename(f),a['refs'],str(b['refs'])[:200]))
    for k in set(a['callers'])|set(b['callers']): ms[k][0]+=a['callers'].get(k,{'ms':0})['ms']; ms[k][1]+=b['callers'].get(k,{'ms':0})['ms']
    for k in a['stageMs']: st[k][0]+=a['stageMs'][k]; st[k][1]+=b['stageMs'].get(k,0)
    for k,l in a['lines'].items():
        c=cls(k)
        if c is None: continue
        q=b['lines'].get(k)
        if q is None: D[c].append((1e9,os.path.basename(f))); continue
        if q!=l: D[c].append((hd(l,q)/100,os.path.basename(f)))
print(A,'->',B,'towns',n,'first stage that moves',dict(first),'refusals changed',bug)
for c,v in D.items(): u=sorted(x[0] for x in v); print('  ',c,'lines moved',len(u),'in towns',len({x[1] for x in v}),'median m',round(u[len(u)//2],2),'max m',round(u[-1],2),'gone',sum(x>1e6 for x in u))
print('   ms',{k:[round(x) for x in v] for k,v in ms.items()},'stages',{k:[round(x) for x in v] for k,v in st.items()})
