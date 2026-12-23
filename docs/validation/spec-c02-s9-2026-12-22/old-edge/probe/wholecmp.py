import json,os,glob,collections
R={}
for f in glob.glob('whole/*.json'):
    n=os.path.basename(f)[:-5]; k,t=n.split('-',1); s=open(f).read().strip().split('\n')[-1]
    try: R.setdefault(t,{})[k]=json.loads(s)
    except Exception: R.setdefault(t,{})[k]={'refused':True,'why':s[:300]}
P=[t for t in R if len(R[t])==2]; print(len(P),'towns with both')
for t in sorted(P):
    a,b=R[t]['today'],R[t]['new']
    if a.get('refused') or b.get('refused') or a.get('bad') or b.get('bad') or a.get('threw') or b.get('threw'): print('  ',t,'today',a.get('why',a.get('bad',a.get('threw'))),'| new',b.get('why',b.get('bad',b.get('threw'))))
fam=collections.defaultdict(list); [fam[t.rsplit('-',2)[0]].append(t) for t in P if 'wallV' in R[t]['today'] and 'wallV' in R[t]['new']]
for k,v in sorted(fam.items()):
    s=lambda w,c:sum(R[t][w][c] for t in v)
    print(k,len(v),' '.join(f"{c} {s('today',c)}->{s('new',c)}" for c in('wallV','gates','ways','sec','wayV','junctions','setV','faces')),'wayKm',round(s('today','wayKm'),1),round(s('new','wayKm'),1),'S3wall s',round(sum(R[t]['today']['ms']['S3wall'] for t in v)/1000/len(v),2),round(sum(R[t]['new']['ms']['S3wall'] for t in v)/1000/len(v),2),'S5a',round(sum(R[t]['today']['ms']['S5a'] for t in v)/1000/len(v),2),round(sum(R[t]['new']['ms']['S5a'] for t in v)/1000/len(v),2), 'back',s('today','back'),s('new','back'))
    ch=[(t,c,R[t]['today'][c],R[t]['new'][c]) for t in v for c in('gates','ways','sec','junctions') if R[t]['today'][c]!=R[t]['new'][c]]; print('    changed:',ch[:14])
