import json,statistics as s,sys
d={}
for l in open(sys.argv[1]):
    if l[0]!='{':continue
    r=json.loads(l);d.setdefault(r['town'],[]).append(r)
ks=['S3','S3wall','S4','S5','S5b','S5a','S5c','S5d']
print('town'.ljust(14),'n',*[k.rjust(20) for k in ks],' roots S3 S4 S5')
for t,rs in d.items():
    row=[]
    for k in ks:
        v=[r['ms'].get(k,0) for r in rs]; row.append(('%.0f (%.0f-%.0f)'%(s.median(v),min(v),max(v))).rjust(20))
    print(t.ljust(14),len(rs),*row,rs[0]['roots'].get('S3','-')[:6],rs[0]['roots'].get('S4','-')[:6],rs[0]['roots'].get('S5','-')[:6],rs[0]['failed'][:150], 'same' if all(r['roots']==rs[0]['roots'] for r in rs) else 'DIFF')
