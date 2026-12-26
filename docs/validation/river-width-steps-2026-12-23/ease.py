# ease.py: what the eased width moves on the 400 rivers (patch.py's law, re-made here on flow/*-t0.jsonl): bank moved = the half-width's growth
import json,math
A=[]
for k in ('relief-60-default','relief-60-coarse','relief-3000-default','relief-3000-coarse'):
  F=[]
  for r in map(json.loads,open(f'flow/{k}-t0.jsonl')):
    b=r['bodies'][0]; c=b['course']; w=b['w']; e=w[:]; seg=[math.dist(p,q) for p,q in zip(c,c[1:])]
    for v in range(len(e)-2,-1,-1): e[v]=max(e[v],math.floor(e[v+1]-seg[v]/4+.5))
    mv=max((y-x)/200 for x,y in zip(w,e)); L=sum(s for s,x,y in zip(seg,w,e) if y-x>20)/100; T=sum(seg)/100
    area=sum(s*((y-x)+(y2-x2))/2 for s,x,y,x2,y2 in zip(seg,w,e,w[1:],e[1:]))/1e4; a0=sum(s*(x+x2)/2 for s,x,x2 in zip(seg,w,w[1:]))/1e4
    q=max((s['q'] for s in r['steps']),default=1)
    arc=[0]
    for s in seg: arc.append(arc[-1]+s)
    j=0; after=1
    for i in range(1,len(e)):
      while arc[i]-arc[j]>e[j]/2: j+=1
      after=max(after,e[i]/e[j])
    F.append((mv,L,T,area,a0,q,after,r['s']))
  A+=F; print(k,'worst bank move',round(max(F)[0],1),'m seed',max(F)[-1])
q=lambda v,p: sorted(v)[int(p*(len(v)-1))]
M=[f for f in A if f[0]>0]
print('rivers',len(A),'with any move',len(M),'> 0.35 m',sum(f[0]>.35 for f in A),'> 1 m',sum(f[0]>1 for f in A),'> 5 m',sum(f[0]>5 for f in A),'> 10 m',sum(f[0]>10 for f in A))
for n,G in (('all moved',M),('rivers with a step > 1.3',[f for f in A if f[5]>1.3]),('> 1.6',[f for f in A if f[5]>1.6])):
  print(n,len(G),'bank move median/p90/max m',*(round(q([f[0] for f in G],p),1) for p in(.5,.9,1)),'| course touched median/max m',*(round(q([f[1] for f in G],p)) for p in(.5,1)),'| water area added median/max %',*(round(100*q([f[3]/f[4] for f in G],p),2) for p in(.5,1)))
print('largest step left after easing',round(max(f[6] for f in A),3),'rivers still > 1.3:',sum(f[6]>1.3 for f in A))
