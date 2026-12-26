import json,glob,os,sys
for d in sys.argv[1:]:
    L=[]
    for f in glob.glob(d+'/*.jsonl'):
        x=json.loads(open(f).readline()); s=x['stages'][-1]; l=x['loose'][-1]
        if s['landHa'] is None or s['capped'] or not l['ribbon']: continue
        rk=[r for r in (x.get('rec') or [])]
        L.append((round(s['landHa']+(l['cm2'] or 0)/1e8-s['askHa'],3),os.path.basename(f)[:-6]))
    m=[a for a in L if 0.055<abs(a[0])<0.38 or a[0]>0.055]; print(d,len(L),'tie-like',m)
