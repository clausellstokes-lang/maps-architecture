"""before/after of subject C: refusals, stage times, S3's re-laid parts"""
import json,statistics as st,sys
b={}
for f in sys.argv[1:]:
    for l in open(f'/home/user/maps-scratch/out/{f}.jsonl'):
        d=json.loads(l); b.setdefault((d['kind'],f),[]).append(d)
for k in sorted(b):
    g=b[k]; t=lambda x: [round(q(d['ms'].get(x,0) for d in g)/1000,1) for q in (lambda v:st.mean(list(v)),lambda v:max(v))]
    bad=[(d['seed'],str(d['log'] or d.get('thrown'))[:140]) for d in g if d['log'] or d.get('thrown')]
    print(*k,'towns',len(g),'S3',t('S3'),'S5',t('S5'),'refused',bad, 'redone/left',sum((d.get('c1') or {}).get('redone',0) for d in g),sum((d.get('c1') or {}).get('left',0) for d in g))
