import json,math,sys
for t in ['relief-60-9','relief-60-12','relief-60-15','relief-60-25','relief-3000-35']:
    try: a=json.load(open(t+'-base.json')); b=json.load(open(t+'-exact.json'))
    except Exception as e: print(t,e); continue
    pa,pb=a['points'],b['points']
    d=[i for i in range(min(len(pa),len(pb))) if pa[i]!=pb[i]]
    dT=[i for i in range(min(len(a['T']),len(b['T']))) if a['T'][i]!=b['T'][i]]
    print(t,'nodes',len(pa),len(pb),'moved',len(d),'T differs',len(dT),'t',a['pickT']['t'],b['pickT']['t'],'sel',sum(a['sel']),sum(b['sel']),'sel differ',sum(x!=y for x,y in zip(a['sel'],b['sel'])))
    print('  picks',[p['node'] for p in a['drawn']],[p['node'] for p in b['drawn']],'gates',[g and (g['at']['x'],g['at']['y']) for g in a['gates']],[g and (g['at']['x'],g['at']['y']) for g in b['gates']])
