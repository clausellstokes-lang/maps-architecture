import json,glob
W='/home/user/maps-scratch/waves/build-M0-c-04-fix-s23/'
def load(p):
  d={}
  for f in glob.glob(p):
    for t in json.load(open(f))['testResults']:
      n=t['name'].split('layout/test/')[-1]
      for a in t['assertionResults']: d[(n,a['fullName'])]=(a['status'],(a['failureMessages'] or [''])[0].split('\n')[0][:200])
  return d
b=load(W+'onbase/*.json'); t=load(W+'three/*.json')
fs={k[0] for k in b}
for k in sorted(t):
  if k[0] not in fs or t[k][0]!='failed' : continue
  s=b.get(k,('?',''))
  print('SAME ' if s==t[k] else 'WORDS' if s[0]=='failed' else 'NEW  ',k[0],'|',k[1][-110:],'|',t[k][1][:150],'|| base:',s[0],s[1][:150])
print(sorted(fs))
print('red on the base alone',[k for k in b if b[k][0]=='failed' and t.get(k,('x',))[0]!='failed'])
