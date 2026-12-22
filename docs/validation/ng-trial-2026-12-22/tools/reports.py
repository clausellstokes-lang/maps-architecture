"""reports.py : the gating and beside clauses of the runs, side by side, with KS bounds; and NG's block areas beside ours."""
import json,os,statistics as st
W='/home/user/maps-scratch/out'
for h,p in(('bentcut-ng','a'),('fusion-ng','b'),('bentcut-ng','b'),('fusion-ng','a')):
    R={}
    for t in('today','cells'):
        f=f'{W}/{t}/{h}/report-{p}.json'
        if os.path.exists(f):
            try: R[t]=json.load(open(f))
            except ValueError: print(f,'is not JSON (truncated?)',os.path.getsize(f))
    if not R: continue
    print('==',h,p); ids=[]
    for r in R.values():
        for c in r['clauses']:
            if c['id'] not in ids: ids.append(c['id'])
    for i in ids:
        o=[]
        for t in R:
            c=next((c for c in R[t]['clauses'] if c['id']==i),None); o.append('-' if c is None else f"{c['ours'] if c['ours'] is None else round(c['ours'],4)} {c['verdict']}")
        print(('GATE ' if c and c['gating'] else 'beside ')+i,'|',' | '.join(o),'|',c and c.get('reference'),c and c['band'])
    for t in R:
        b=R[t].get('beside',{}); print(t,{k:b.get(k) for k in('ngBlockAreasM2','s8Warnings','courtShareByBand') if k in b}, R[t].get('census',{}).get('classes'))
