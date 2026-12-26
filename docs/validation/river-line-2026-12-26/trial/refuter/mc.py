import json,glob,sys
R=lambda f:{(r:=json.loads(l))['id']:r for l in open(f)}
N=R('m-none.jsonl'); P=R('m-base.jsonl')
print('proto vs hx p6 dB', {i:N[i]['dB'] for i in list(N)[:2]}, 'E',{i:N[i].get('E') for i in N},'moved',[i for i in N if N[i]['dB']!=P[i]['dB']])
for f in sorted(glob.glob('m-*.jsonl')):
  if f in('m-none.jsonl','m-base.jsonl'): continue
  r=R(f); print(f,'bodies differ',[i for i in r if r[i].get('dB')!=N[i]['dB']],'terrain differ',[i for i in r if r[i].get('dT')!=N[i]['dT']],'thrown',[(i,(r[i].get('thrown') or r[i].get('refused'))[:90]) for i in r if r[i].get('thrown') or r[i].get('refused')][:3])
