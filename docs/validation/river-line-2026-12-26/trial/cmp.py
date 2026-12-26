import json,sys
A,B=[{r['id']:r for r in json.load(open(f))} for f in sys.argv[1:3]]
n=lambda r,k:len(r.get(k) or [])
fault=lambda r:any(n(r,k) for k in ('13v','13l','13m'))
mv=[i for i in A if A[i]['dB']!=B[i]['dB']]
print('moved',len(mv),'| moved without a fault before',[i for i in mv if not fault(A[i])],'| faulty and not moved',[i for i in A if fault(A[i]) and i not in mv])
for k in ('13v','13l','13m'): print(k,'left/new',[(i,[(round(h[1]),round(h[2]),h[3]) for h in B[i][k]],'NEW' if not n(A[i],k) else '') for i in B if n(B[i],k)])
print('refused',[i for i in B if B[i]['refused']],'core lost',[i for i in B if B[i]['riv'][0]['reachesCore']!=A[i]['riv'][0]['reachesCore']],'cut over cap',[i for i in B if B[i]['riv'][0]['maxCarveCm']>400],'fallbacks',[(i,B[i]['fallbacks']) for i in B if B[i]['fallbacks']],'fewer sites >20%',[(i,A[i]['nSites'],B[i]['nSites']) for i in B if B[i]['nSites'] is not None and B[i]['nSites']<.8*(A[i]['nSites'] or 0)])
