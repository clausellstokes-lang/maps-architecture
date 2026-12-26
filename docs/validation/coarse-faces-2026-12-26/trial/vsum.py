import json,glob,sys
D=sys.argv[1]; R=[json.load(open(f)) for f in glob.glob(D+'/*.json')]
print('towns',len(R),'towns with nothing at fan 2 tier 1',[r['name'] for r in R if not r['rows'][4]['laid'] and not r['rows'][4]['left']])
for i in range(len(R[0]['rows'])):
    q=[(r['name'],r['rows'][i]) for r in R]; L=[l for _,x in q for l in x['laid']]; cuts=[l for l in L if l[0]!='join']
    left=[(n,y[1]) for n,x in q for y in x['left']]
    print(json.dumps(q[0][1]['v']),'laid',len(L),'join',sum(l[0]=='join' for l in L),'end',sum(l[0]=='end' for l in L),'side',sum(l[0]=='side' for l in L),'km %.1f'%(sum(l[2] for l in L)/1000),'longest',max([l[2] for l in L] or [0]),'left',len(left),'ms med %.0f max %.0f'%(sorted(x['ms'] for _,x in q)[len(q)//2],max(x['ms'] for _,x in q)),{k:v for _,x in q for k,v in (x.get('refused') or {}).items()})
    if len(left)<14: print('      ',left)
