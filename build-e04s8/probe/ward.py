import json,glob,sys,statistics as S
R={}
for f in glob.glob('/home/user/maps-scratch/waves/build-e04s8/'+(sys.argv[1] if len(sys.argv)>1 else 'census-tree')+'/*.json'):
    r=json.load(open(f))
    if 'landHa' in r: R[r['name']]=r
g80=[R[f'{k} {s} rings=drawn'] for k in('flat','relief60') for s in range(41,81) if f'{k} {s} rings=drawn' in R]
def show(n,g):
    g=[r for r in g if r['wardMedHa'] is not None]
    print(n,len(g),'below inside',sum(r['wardMedHa']<r['insideMedHa'] for r in g),'below town',sum(r['wardMedHa']<r['townMedHa'] for r in g),'med ward',S.median(r['wardMedHa'] for r in g),'med inside',S.median(r['insideMedHa'] for r in g),'within one',sum(abs(r['inside']-r['nd'])<=1 for r in g),'off',{d:sum(r['inside']-r['nd']==d for r in g) for d in range(-3,4)},'apart',min(r['outside'] for r in g),S.median(r['outside'] for r in g),max(r['outside'] for r in g),'share',min(round(r['outsideHa']/r['lastLandHa'],2) for r in g),'big>top+floor',sum(1 for r in g for a in r['outAreas'] if a>r['band'][0]+r['band'][1]), 'least out m2',min(r['leastOutM2'] for r in g if r['leastOutM2']))
show('80 unseen',g80)
for k in('flat','river','relief60','relief3000'):
    show(k+' CITY',[r for r in R.values() if r['kind']==k and 'test' not in r['opt'] and 'area' not in r['opt']])
show('relief60 test',[r for r in R.values() if r['kind']=='relief60' and 'test' in r['opt']])
show('river test',[r for r in R.values() if r['kind']=='river' and 'test' in r['opt']])
show('frames',[r for r in R.values() if 'area' in r['opt']])
print([ (r['name'],r['wardMedHa'],r['insideMedHa'],r['wards']) for r in g80 if r['wardMedHa']>=r['insideMedHa']])
nw=[r['name'] for r in R.values() if r['wardMedHa'] is None]; print('no ward',len(nw),nw[:20])
print('all',len(R),'twosided',sum(r['twoSided'] for r in R.values()),'unowned',sum(r['unowned'] for r in R.values()),'warnings',[(r['name'],r['warnings']) for r in R.values() if r['warnings']],'workcut',sum(1 for r in R.values() if r['workCut']), 'scraps across',sum(r['scraps']['acrossWall'] for r in R.values()),'to strips',sum(r['scraps']['toStrips'] for r in R.values()),'non ribbon',[r['name'] for r in R.values() if not r['ribbon']])
