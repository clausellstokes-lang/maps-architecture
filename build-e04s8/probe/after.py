# after.py: everything the notes need once the chain is done
import json,glob,os,subprocess,statistics as S
D='/home/user/maps-scratch/waves/build-e04s8/'
def load(d): return {json.load(open(f))['name']:json.load(open(f)) for f in glob.glob(D+d+'/*.json')}
b,t=load('census-base'),load('census-final')
print('towns',len(b),len(t),'missing',sorted(set(b)^set(t))[:10])
ref=lambda R:{n:(r.get('bugs'),r.get('details'),r.get('threw')) for n,r in R.items() if r.get('bugs') or r.get('threw') or 'landHa' not in r}
print('REFUSED base',len(ref(b)),ref(b)); print('REFUSED tree',len(ref(t)),ref(t))
print('BUFFER base',sum(1 for r in b.values() if r.get('warnings')),'tree',[(n,r['warnings']) for n,r in t.items() if r.get('warnings')])
def law(R,f): return sum(1 for r in R.values() if 'landHa' in r and abs(f(r)-r['nd'])<=1),sum(1 for r in R.values() if 'landHa' in r)
print('count law base (all)',law(b,lambda r:r['districts']),'tree (inside)',law(t,lambda r:r['inside']),[ (n,r['inside'],r['nd']) for n,r in t.items() if 'landHa' in r and abs(r['inside']-r['nd'])>1])
ins=[r['inside'] for r in b.values() if 'landHa' in r and 'test' not in r['opt']]; print('inside the wall at CITY, base median',S.median(ins),'tree',S.median([r['inside'] for r in t.values() if 'landHa' in r and 'test' not in r['opt']]))
u=[f'{k} {s} rings=drawn' for k in('flat','relief60') for s in range(41,81)]
for nm,R in (('base',b),('tree',t)):
    g=[R[n] for n in u if n in R and R[n].get('wardMedHa') is not None]
    print(nm,'80 unseen',len(g),'wards below inside',sum(r['wardMedHa']<r['insideMedHa'] for r in g),'below town',sum(r['wardMedHa']<r['townMedHa'] for r in g),'median ward',S.median(r['wardMedHa'] for r in g),'inside',S.median(r['insideMedHa'] for r in g),'town',S.median(r['townMedHa'] for r in g))
o=[r['outsideHa']/r['lastLandHa'] for r in b.values() if 'landHa' in r and r['lastLandHa'] and 'test' not in r['opt'] and 'area' not in r['opt']]; print('outside ÷ stage land, CITY: base median',S.median(o),'max',max(o)); o=[r['outsideHa']/r['lastLandHa'] for r in t.values() if 'landHa' in r and r['lastLandHa'] and 'test' not in r['opt'] and 'area' not in r['opt']]; print(' tree',min(o),S.median(o),max(o))
w=[(r['beyondWallHa'].get('hinterInWall',0),n) for n,r in t.items() if 'landHa' in r]; w.sort(); print('IN WALL: median',S.median([x for x,_ in w]),'top',w[-5:],'over 1 ha',sum(x>1 for x,_ in w)); p=sorted([(q[0],n) for n,r in t.items() for q in r.get('inWallPieces') or []]); print(' largest pieces m2',p[-4:],'pieces >=1000 m2',sum(x>=1000 for x,_ in p),'of',len(p)); print(' base in wall',S.median([r['beyondWallHa'].get('hinterInWall',0) for r in b.values() if 'landHa' in r]),max([r['beyondWallHa'].get('hinterInWall',0) for r in b.values() if 'landHa' in r]))
lo=[r['leftOpen'] for r in t.values() if 'landHa' in r]; print('LEFT OPEN parts median',S.median([l['parts'] for l in lo]),'max',max(l['parts'] for l in lo),'ha max',max(l['areaCm2'] for l in lo)/1e8)
print('BIG OUT',[(n,r['outAreas'][-1]) for n,r in t.items() if 'landHa' in r and r['outAreas'] and r['outAreas'][-1]>sum(r['band'])])
print('least district outside m2',min(r['leastOutM2'] for r in t.values() if r.get('leastOutM2')))
for d in ('q305-base','q305-tree'):
    print('Q305',d)
    for n,r in sorted(load(d).items()):
        q=r['q305']; bad=[x for x in q['runs'] if x[2]==0 or x[0]>4*x[1]]; print('  ',n,'in corridor m',q['inCorridorM'],'runs',len(q['runs']),'longest [m, corridor, crossings]',max(q['runs'],default=None),'no crossing or > 4 widths',bad)
for n,r in load('s8-tree').items(): print('S8',n,r.get('bugs'),r.get('s8'))
