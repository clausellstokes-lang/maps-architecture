import json,sys
T='/home/user/maps-scratch/waves/trial/store/'
b={};s={}
for p in range(3):
  for f in('reg','A'):
    for l in open(T+f'small-base-{f}-{p}.jsonl'): x=json.loads(l); b[x['id']]=x
  for l in open(T+f'{sys.argv[1]}-{p}.jsonl'): x=json.loads(l); s[x['id']]=x
rf=lambda x:{d['id'] for d in x['dropped'] if d['reason']=='refused'}
sv=[(i,d) for i,x in s.items() for d in rf(b[i])-rf(x)]
print(len(s),'refused',sum(len(rf(x)) for x in s.values()),'empty',sum(d['reason']=='empty' for x in s.values() for d in x['dropped']),'hard',sum(len(x['hard']) for x in s.values()),'saved',len(sv),'newly refused',[(i,rf(x)-rf(b[i])) for i,x in s.items() if rf(x)-rf(b[i])])
print('dL0 moved',sum(b[i]['dL0']!=x['dL0'] for i,x in s.items()))
for i,d in sv:
  for g in s[i]['gap']:
    if g['id']==d:
      w=g['seq'].split(' '); lo=max(j for j,q in enumerate(w) if q.startswith('own')); t=w[lo+1:]
      if t and t[0].startswith('dry'): print('STILL DRY',i,t)
for i,x in s.items():
  for f in x['fallbacks']:
    if 'dry land' in f['why'] or 'no sound part' in f['why']: print(i,f['id'],f['why'])
