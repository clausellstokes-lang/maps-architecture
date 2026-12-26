# sumall.py : median (least to most) of each form and town of measured/timeall.txt; roots compared between today and form 0
import json,sys
from statistics import median
R={}
for l in open('/home/user/maps-scratch/fa/measured/timeall.txt'):
    form,j=l.split(' ',1)
    if not j.startswith('{"town'): print('??',l[:200]); continue
    r=json.loads(j); R.setdefault((r['town'],form),[]).append(r)
for (t,f),rs in sorted(R.items()):
    ks=[k for k in ['S1','S3wall','S3','S4','S5a','S5b','S5c','S5d','S5','S6','S8'] if k in rs[0]['ms']]
    print(t,f,len(rs),'load',rs[0]['load'],'|',' '.join('%s %d (%d-%d)'%(k,median(r['ms'][k] for r in rs),min(r['ms'][k] for r in rs),max(r['ms'][k] for r in rs)) for k in ks),'| roots',len({json.dumps(r['roots']) for r in rs}), rs[0]['failed'])
for t in {k[0] for k in R}:
    for a,b in (('today','0'),('today-S8','0-S8')):
        if (t,a) in R: print(t,a,'same roots as',b,R[(t,a)][0]['roots']==R[(t,b)][0]['roots'],R[(t,a)][0]['recs']==R[(t,b)][0]['recs'])
