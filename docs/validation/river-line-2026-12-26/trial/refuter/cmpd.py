import json,collections
A,B=[{(r:=json.loads(l))['id']:r for l in open(f)} for f in('d-base.jsonl','d-plat.jsonl')]
C=collections.defaultdict(list)
for i,a in A.items():
  b=B[i]
  if 'b' not in a or 'b' not in b:
    C['thrown/err base %s new %s'%('b' not in a,'b' not in b)].append((i,a.get('thrown'),b.get('thrown')));continue
  if a['cyc'] or b['cyc']: C['cycle %s %s'%(a['cyc']>0,b['cyc']>0)].append(i)
  if b['up'] or b['deep']>a['deep'] and b['deep']>400: C['deep/up'].append((i,a['deep'],b['deep']))
  if len(a['b'])!=len(b['b']): C['bodies differ'].append(i)
  for k,(p,q) in enumerate(zip(a['b'],b['b'])):
    kk='main' if k==0 else 'trib'
    if p['h']!=q['h']:
      C[kk+' moved'].append(i)
      if k>0 and a['b'][0]['h']==b['b'][0]['h']: C['trib moved, main same'].append((i,k,p['lt'],q['lt']))
    for f in('fits','core','outf','flow','corr','at'):
      if p.get(f)!=q.get(f): C[kk+' %s %s->%s'%(f,p.get(f),q.get(f))].append((i,k))
    if q['fall']: C[kk+' width falls (base %s)'%(p['fall']>0)].append((i,k,q['fall']))
    if not q['bedok']: C[kk+' bed rises (base ok %s)'%p['bedok']].append(i)
    if q['g']>1.6: C[kk+' grows>1.6 '+('est' if '/estuary/' in i else 'none')].append((i,k,p['g'],q['g']))
    if p['g']>1.6: C['BASE '+kk+' grows>1.6 '+('est' if '/estuary/' in i else 'none')].append((i,k,p['g']))
print(sum(r.get('ms',0) for r in A.values()),sum(r.get('ms',0) for r in B.values()),'max ms',max(r.get('ms',0) for r in B.values()))
for k,v in sorted(C.items()): print(len(v),k,v[:4])
