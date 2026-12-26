"""fold.py <folder of *.jsonl> <list>: the counts of the brief's section 4, both forms."""
import json,sys,statistics as st
O=sys.argv[1]; rows={}
for l in open(sys.argv[2]):
    if not l.strip(): continue
    n=l.split()[0]
    try: rows[n]=json.loads(open(f'{O}/{n}.jsonl').read().strip().split('\n')[-1])
    except FileNotFoundError: pass
towns=sorted({n[:-2] for n in rows}); q=lambda l,p:round(sorted(l)[min(len(l)-1,int(p*len(l)))],3) if l else None
def three(l): return (round(min(l),2),round(st.median(l),2),round(max(l),2)) if l else None
def say(title,names):
    print(f'\n## {title}: {len(names)} towns')
    for on in(0,1):
        R=[(n,rows[f'{n}-{on}']) for n in names if f'{n}-{on}' in rows]; bad=[(n,r) for n,r in R if r['log'] or r['thrown'] or r.get('bugs')]
        print('\n### '+('new' if on else 'today'),len(R)); print('refused:',[(n,(r['log'] or [r['thrown'][:200]])[0][:170]) for n,r in bad] or 'none')
        G=[(n,r) for n,r in R if 'walls' in r]; W=[(n,k,w) for n,r in G for k,w in enumerate(r['walls'])]
        print('walls',len(W),'| meet or cross water:',sum(w['wet']>0 for _,_,w in W),'| water gates',sum(len(w['water']) for _,_,w in W),'widths',sorted(x for _,_,w in W for x in w['water'] if x))
        F=[(n,k,w) for n,k,w in W if w.get('askHa')]
        print('land laid over asked, least/middle/most:',three([w['landHa']/w['askHa'] for _,_,w in F]),'capped',sum(bool(w['capped']) for _,_,w in F),'| area over asked',three([w['areaHa']/w['askHa'] for _,_,w in F]))
        print('gates: roads',sum(w['main'] for _,_,w in W),'asked',sum(w.get('n') or 0 for _,_,w in W),'| walls with fewer than asked',[(n,k+1,w['main'],w['n']) for n,k,w in F if w['main']<w['n']],'| more',[(n,k+1,w['main'],w['n']) for n,k,w in F if w['main']>w['n']])
        print('within 120 m of the river, per wall:',three([w['onRiver'] for _,_,w in W]),'| outward over 10:',sum(len(w['outward']) for _,_,w in W),'| over 30:',sum(sum(t>30 for t in w['outward']) for _,_,w in W))
        print('corners over 60:',sum(len(w['corners']) for _,_,w in W),'on',sum(bool(w['corners']) for _,_,w in W),'walls | streets through a wall off a gate:',sum(w['off'] for _,_,w in W),'in',sum(w['off']>0 for _,_,w in W),'walls')
        print('no way out:',{x:sum((w.get('unserved') or []).count(x) for _,_,w in W) for x in('no_source','inner','outer','invalid','twin')},'short',sum(w.get('short') or 0 for _,_,w in W),'| S4 parts unserved',sum(len(r.get('s4unserved') or []) for _,r in G),[ (n,r['s4unserved']) for n,r in G if r.get('s4unserved')][:8])
        print('walls off their course:',[(n,k+1,w['course'][:70]) for n,k,w in W if w['course']])
        print('length over width:',three([w['longWide'] for _,_,w in W]),'| ms S3',three([r['ms'].get('S3',0) for _,r in R]),'S5',three([r['ms'].get('S5',0) for _,r in R]),'all',three([sum(r['ms'].values()) for _,r in R]))
        B=[(n,r) for n,r in G if r.get('boundM')] if on else []
        if on:
            print('towns with a bounding river',len(B),'of',len(G),'| widths',three([x for _,r in B for x in r['boundM'] if x]))
            print('a bridge gate',sum(bool(r['bridge']) for _,r in B),'| its road over the river',sum(r['bridgesUsed']>0 for _,r in B),'| none:',[(n,r['boundM'],r['bridge'],r['s4unserved']) for n,r in B if not r['bridge'] or not r['bridgesUsed']])
            FW=[(n,k,w) for n,r in B for k,w in enumerate(r['walls'])]; print('walls of those that meet or cross water',[(n,k+1,w['wet']) for n,k,w in FW if w['wet']>0])
            last=[r['walls'][-1]['bank'] for _,r in B if r['walls'][-1]['bank']]; print('last wall from the bank: least',three([b[0] for b in last]),'middle',three([b[1] for b in last]))
            first=[r['walls'][0]['bank'] for _,r in B if len(r['walls'])>1 and r['walls'][0]['bank']]; print('first of two: least',three([b[0] for b in first]),'middle',three([b[1] for b in first]))
            print('two walls at the river, least apart',three([w['gapRiver'][0] for _,_,w in FW if w.get('gapRiver')]),'middle',three([w['gapRiver'][1] for _,_,w in FW if w.get('gapRiver')]),'under 23 m:',[(n,w['gapRiver'][0]) for n,_,w in FW if w.get('gapRiver') and w['gapRiver'][0]<23])
            print('gates of S3 dropped',[(n,r['dropped']) for n,r in B if r['dropped']],'| river gates a wall',three([w['onRiver'] for _,_,w in FW]))
        P=[(n,r) for n,r in G if r['outside']['landHa']]; keep=[(n,r) for n,r in P if rows.get(f'{n}-1',{}).get('boundM')]
        print('far bank (towns whose river bounds in the new form): share',three([r['outside']['farHa']/r['outside']['landHa'] for _,r in keep]),'ha',three([r['outside']['farHa'] for _,r in keep]),'| no land there',sum(r['outside']['farHa']<.2 for _,r in keep),'| from the bridge, middle',three([r['outside']['toBridgeM'][0] for _,r in keep if r['outside'].get('toBridgeM') and r['outside']['toBridgeM'][0]]))
    pair=[(n,rows[f'{n}-0'],rows[f'{n}-1']) for n in names if f'{n}-0' in rows and f'{n}-1' in rows and rows[f'{n}-1'].get('boundM') and rows[f'{n}-0'].get('walls') and rows[f'{n}-1'].get('walls') and len(rows[f'{n}-0']['walls'])==len(rows[f'{n}-1']['walls'])]
    print('\nlength over width, new over today, last wall:',three([b['walls'][-1]['longWide']/a['walls'][-1]['longWide'] for _,a,b in pair]),'medians',st.median([a['walls'][-1]['longWide'] for _,a,b in pair]) if pair else None,st.median([b['walls'][-1]['longWide'] for _,a,b in pair]) if pair else None)
for t,p in (('flat, the town at its river','A'),('relief-60, the town at its river','H'),('towns whose wall crosses water today','C')): say(t,[n for n in towns if n.startswith(p)])
