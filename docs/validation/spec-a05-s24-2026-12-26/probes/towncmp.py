import json,glob,os
W='/home/user/maps-scratch/waves/s24/towns/'
rd=lambda f:[json.loads(l) for l in open(f) if l.startswith('{"town')][0]
n=d=0;sh={}
for a in sorted(glob.glob(W+'before-*.json')):
    b=a.replace('before-','after-')
    if not os.path.exists(b): continue
    x,y=rd(a),rd(b); n+=1
    sh[x['town']]={k:v['shape'] for k,v in x['arenas'].items() if v['shape']}
    bad=[k for k in('roots','recs','report','failed','arenas') if x[k]!=y[k]]
    if bad: d+=1; print('DIFFER',x['town'],bad)
print(n,'towns compared,',d,'differ; shape rows',sum(sum(v.values()) for v in sh.values()),'failed',sum(1 for a in glob.glob(W+'before-*.json') if rd(a)['failed']))
