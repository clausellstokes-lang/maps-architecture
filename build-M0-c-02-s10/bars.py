import json,glob,statistics as st,re,sys
sets={'flat':[], 'river':[], 'relief-60 default':[], 'relief-60 coarse':[], 'relief-3000 default':[], 'relief-3000 coarse':[], 'smallriver':[],'small900':[]}
for f in glob.glob(D+'/*.json') if (D:=sys.argv[1]) else []:
    r=json.load(open(f)); k={'flat':'flat','river':'river','smallriver':'smallriver','river900':'small900','riverN':'small900'}.get(r['fam'],r['fam']+' '+r['config']); sets[k].append(r)
for k,l in sets.items():
    ok=[r for r in l if 'n' in r]; laid=[r for r in ok if r['report']['course']['laid']]
    g=[x for r in ok for x in r['gates'] if 'off' not in x]; w=[x for r in ok for x in r['water']]
    gl=[x for r in laid for x in r['gates']]; 
    nd=[r['nudge'] for r in ok if r.get('nudge')]
    print(k,'towns',len(l),'refused',sum('refused' in r for r in l),'fallback',len(ok)-len(laid),'| gates',len(g),'out>10',sum(x['t70']>10 for x in g),'(laid',sum(x['t70']>10 for x in gl),') floor5/15/70 min %.0f %.0f %.0f'%tuple(180-max(abs(x[a]) for x in gl) for a in('t5','t15','t70')),'| water',len(w),'out>10',sum(x['t70']>10 for x in w),'longest %.0f m'%(max([x['len'] for x in w],default=0)/100),'| corners>60',sum(len(r['corners']) for r in ok),'turning med %.2f max %.2f'%(st.median(r['turning'] for r in ok),max(r['turning'] for r in ok)),'| nudge pooled %.2f%% worst %.1f m, towns over 3%%: %d'%(100*sum(x['beyond'] for x in nd)/sum(x['all'] for x in nd),max(x['worst'] for x in nd)/100,sum(x['beyond']/x['all']>.03 for x in nd)),'| near bank',sum(len(r['near']) for r in ok),'| further',sum((r['report']['course']['furtherCrossings']>0) for r in ok),'slid med %.0f max %.0f m'%(st.median(x['slid'] for x in gl)/100,max(x['slid'] for x in gl)/100),'rungs',sum(len(r['report']['rungs']) for r in ok), 'ms med',st.median(r['ms'] for r in ok))
