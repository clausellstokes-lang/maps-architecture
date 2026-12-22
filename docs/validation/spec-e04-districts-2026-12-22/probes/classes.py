# What the compartments below the band's floor are: per group of towns, by what a merge may take and by width (2A/P)
import json,glob,sys
from collections import Counter,defaultdict
N=defaultdict(Counter);HA=defaultdict(Counter);T=Counter();QA=defaultdict(list);LAND=Counter();BIG=defaultdict(list);ND=defaultdict(list);SEAT=defaultdict(Counter)
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
  d=json.load(open(f)); e=d.get('ex')
  if not e or d.get('none'): print('no S6:',f); continue
  g=d['fx']+' '+d['cfg'];T[g]+=1;F=e['faces'];cl=e['claimable'];L=e['links'];n=len(F)
  wl=set()
  for h,rs in e['roles']:
    if any(x.startswith('wall:') or x.startswith('wall_gate:') for x in rs): wl|={h,h^1}
  hf={h:i for i,rs in enumerate(e['rings']) for r in rs for h in r}
  wp={(hf[h],hf.get(h^1)) for h in wl if h in hf}
  comp=[-1]*n;cs=[]
  for i in range(n):
    if not cl[i] or comp[i]>=0: continue
    q=[i];comp[i]=len(cs);m=[]
    while q:
      a=q.pop();m.append(a)
      for j,l,b in L[a]:
        if cl[j] and comp[j]<0 and not b&127: comp[j]=len(cs);q.append(j)
    cs.append(m)
  A=[sum(F[i]['a'] for i in c)/1e8 for c in cs];fl=d['report']['bandHa'][0];LAND[g]+=sum(A)
  BIG[g].append(sum(a>=fl for a in A));ND[g].append(d['report']['nd'])
  for x in d['grown']:
    if x['kind'] in('gate','bridgehead'):
      a=F[x['face']]['a']/1e8;SEAT[g]['<0.01 ha' if a<.01 else '0.01-0.25' if a<.25 else '0.25-2.4' if a<2.4 else '2.4-floor' if a<fl else '>=floor']+=1
  for ci,c in enumerate(cs):
    if A[ci]>=fl: N[g]['0 whole compartments (>= floor)']+=1;HA[g]['0 whole compartments (>= floor)']+=A[ci];continue
    s=set(c);per=0;st=set()
    for i in c:
      per+=F[i]['per']
      for j,l,b in L[i]:
        if j in s: per-=l;continue
        if cl[j]:
          if (i,j) in wp: st.add('wall')
          elif b&4: st.add('water')
          elif b&2: st.add('setback')
          else: st.add('street')
        elif (F[j]['owner'] or '').startswith('wall_strip'): st.add('strip')
    w=2*A[ci]*1e6/per; k='thin' if w<20 else 'wide'
    c_='1 meets a district across a street' if 'street' in st else '2 across a setback line only' if 'setback' in st else '3 no neighbour but the strip, the wall line, water' 
    k=c_+', '+k;N[g][k]+=1;HA[g][k]+=A[ci];QA[k].append(A[ci])
for g in sorted(N):
  print('\n%s: %d towns, land %.0f ha a town, N_d %s, compartments >= floor %s'%(g,T[g],LAND[g]/T[g],sorted(set(ND[g])),sorted(BIG[g])))
  for k in sorted(N[g]): print('  %-62s %6.1f a town %8.3f ha a town (%.2f %% of the land)'%(k,N[g][k]/T[g],HA[g][k]/T[g],100*HA[g][k]/LAND[g]))
  print('  seat faces of the gate and bridgehead wards:',dict(SEAT[g]))
print()
for k in sorted(QA):
  q=sorted(QA[k]);print('%-62s n %4d  p10 %.4f  p50 %.4f  p90 %.4f  max %.3f ha'%(k,len(q),q[len(q)//10],q[len(q)//2],q[9*len(q)//10],q[-1]))
