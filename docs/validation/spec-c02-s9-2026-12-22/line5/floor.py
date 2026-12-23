import json,math,sys
def at(R,cum,L,s):
    s%=L; lo,hi=0,len(R)
    while hi-lo>1:
        m=(lo+hi)//2
        if cum[m]<=s: lo=m
        else: hi=m
    a=R[lo];b=R[(lo+1)%len(R)];w=cum[lo+1]-cum[lo];t=(s-cum[lo])/w if w else 0
    return(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]))
for f in sys.argv[1:]:
  res={}
  for l in open(f):
    d=json.loads(l)
    for w in d['walls']:
      R=[tuple(p) for p in w['ring']]
      if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(R,R[1:]+R[:1]))<0:R=R[::-1]
      cum=[0]
      for a,b in zip(R,R[1:]+R[:1]):cum.append(cum[-1]+math.dist(a,b))
      L=cum[-1];ix={p:i for i,p in enumerate(R)}
      for g in w['main']:
        g=tuple(g[0]) if isinstance(g[0],list) else tuple(g)
        if g not in ix: print('gate off ring',d['kind'],d['seed']);continue
        for arm in (500,1500,7000):
          a=at(R,cum,L,cum[ix[g]]-arm);b=at(R,cum,L,cum[ix[g]]+arm)
          t=math.degrees(math.atan2(b[1]-g[1],b[0]-g[0])-math.atan2(g[1]-a[1],g[0]-a[0]));t=(t+180)%360-180
          q=res.setdefault((d['kind'],arm//100),[0,[],[]]);q[0]+=1;q[1].append((180-abs(t),d['seed'],w['stage'],round(t,1)));q[2].append(t>10)
  for k,q in sorted(res.items()): q[1].sort(); print(f[-12:],k,'gates',q[0],'smallest angles',[(round(a),s,w,t) for a,s,w,t in q[1][:3]],'under 100:',sum(a<100 for a,*_ in q[1]),'out>10:',sum(q[2]))
