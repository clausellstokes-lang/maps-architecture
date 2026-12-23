# table.py: the figures of README (1) and (2) from flow/*.jsonl (flow.mts, seeds 0 to 99 of each family)
import json,sys,glob
pc=lambda a,b: f'{a}/{b}'
for t in '012':
  tot=[0]*12; print('tributaries asked for:',t)
  for k in ('relief-60-default','relief-60-coarse','relief-3000-default','relief-3000-coarse'):
    try: R=[json.loads(l) for l in open(f'flow/{k}-t{t}.jsonl')]
    except FileNotFoundError: continue
    S=[(r['s'],s) for r in R for s in r['steps'] if s['body']==0]; T=[s for r in R for s in r['steps'] if s['body']>0]
    B=[x for x in S if x[1]['q']>1.6]; m=max(S,key=lambda x:x[1]['q'])
    shrink=sum(any(b>a for a,b in zip(w['w'][1:],w['w'])) for r in R for w in r['bodies'])
    row=[len(R),len({a for a,_ in S}),len(S),len({a for a,_ in B}),len(B),sum(s['mouthM'] is not None and s['mouthM']<=50 for _,s in S),sum(s['mouthM'] is not None and s['mouthM']<=50 for _,s in B),
      sum(s['arm']>s['before'] for _,s in S),sum(s['arm']>s['before'] for _,s in B),sum(s['arm']>=.8*(s['after']-s['before']) for _,s in S),sum(len(r['bodies'])-1 for r in R),len(T)]
    tot=[a+b for a,b in zip(tot,row)]
    L=sorted(s['armM'] for _,s in S)
    print(f'  {k}: {row} shrink {shrink} max {m[1]["q"]} seed {m[0]} {2*m[1]["h0"]/100}->{2*m[1]["h1"]/100} m; arm length median {L[len(L)//2]} m; border arms {sum(s["armFromBorder"] for _,s in S)}')
  print('  ALL',dict(zip(['rivers','rivers>1.3','steps>1.3','rivers>1.6','steps>1.6','mouth<=50 (1.3)','mouth<=50 (1.6)','arm>river (1.3)','arm>river (1.6)','one arm >=80% of the jump','trib bodies','trib steps'],tot)))
