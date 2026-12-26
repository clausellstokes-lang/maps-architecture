import json,collections
D='/home/user/maps-scratch/waves/check-M0-c-04'; B='/home/user/maps-scratch/waves/build-M0-c-04-fix-s14'
recs=[json.loads(l) for i in range(3) for l in open(f'{D}/c2/r-{i}.jsonl')]
sets={'own':[json.loads(l)['o'] for i in range(3) for l in open(f'{D}/c2/r-{i}.jsonl')]}
key=lambda o: json.dumps(o,sort_keys=True)
which={}
for n,l in sets.items():
    for o in l: which[key(o)]=n
base={key(json.loads(l)['o']):json.loads(l) for i in range(3) for l in open(f'{B}/c0/r-{i}.jsonl')}
c2={key(json.loads(l)['o']):json.loads(l) for i in range(3) for l in open(f'{B}/c2/r-{i}.jsonl')}
print('records',len(recs),collections.Counter(which[key(r['o'])] for r in recs),'threw',[r['o'] for r in recs if 'threw' in r])
print('ms total',sum(r['ms'] for r in recs)//1000)
# refusals
print('--- refusals (tree, mine)')
for r in recs:
    if r.get('bugs'): print('  ',which[key(r['o'])],key(r['o']),r['bugs'],'| base:',base.get(key(r['o']),{}).get('bugs','n/a'),'| builder tree:',c2.get(key(r['o']),{}).get('bugs','n/a'))
print('--- base refusals within my sample')
for r in recs:
    b=base.get(key(r['o']))
    if b and b.get('bugs'): print('  ',key(r['o']),b['bugs'],'-> now',r.get('bugs'))
for n in ['own','third','extra','nobank']:
    rs=[r for r in recs if which[key(r['o'])]==n]
    print(n,len(rs),'refused now',sum(1 for r in rs if r.get('bugs')),'refused on base',sum(1 for r in rs if base.get(key(r['o']),{}).get('bugs')))
# no bank: digest identity
nb=[r for r in recs if r.get('later') is False]
same=sum(1 for r in nb if key(r['o']) in base and base[key(r['o'])].get('dig')==r.get('dig') and r.get('dig'))
print('--- bankLater null:',len(nb),'with base record',sum(1 for r in nb if key(r['o']) in base),'digest equal',same)
for r in nb:
    b=base.get(key(r['o']))
    if b and b.get('dig')!=r.get('dig'): print('  DIFF',key(r['o']),b.get('dig'),r.get('dig'),b.get('bugs'),r.get('bugs'))
    if b is None: print('  no base (own)',key(r['o']),r.get('bounded'),r.get('river'))
print('   bounded-first-only (bank!=null, later null):',sum(1 for r in nb if r.get('bounded')), 'fieldRoom on T:',sum(1 for r in recs if r.get('fieldRoom')))
# also tree-vs-builder-tree digest for all
eq=sum(1 for r in recs if key(r['o']) in c2 and c2[key(r['o'])].get('dig')==r.get('dig'))
print('tree digest equals builder c2:',eq,'of',sum(1 for r in recs if key(r['o']) in c2))
for r in recs:
    c=c2.get(key(r['o']))
    if c and c.get('dig')!=r.get('dig'): print('  c2 DIFF',key(r['o']),c.get('dig'),r.get('dig'),c.get('bugs'),r.get('bugs'))
# walled later stages
W=[(r,s) for r in recs if r.get('later') for s in (r.get('stages') or []) if s['k']>=2 and s.get('walled') and 'rule' in s]
print('--- later walled stages with a bank:',len(W),'between:',sum(1 for r,s in W if r['between']))
def show(name,f,rows=W,lim=8):
    bad=[(r,s) for r,s in rows if f(r,s)]
    print(f'  {name}: {len(bad)}')
    for r,s in bad[:lim]: print('     ',key(r['o']),{k:s.get(k) for k in ('k','rule','edgeNear','edgeInWaterM','edgeLowM','edgeNearFree','edgeX','zone','zoneNotHeld','zoneInPrevSel','wallNear','wallInWaterM','wallX','apartRiver','farCells','wetSel','roadsOff','roadsWet','closedPicks','n','nExp','byLand','share','mains','waterGates','c','roads','frontGates','course')})
show('I1 selected off own bank',lambda r,s:s['farCells']>0)
show('I1 selected wet',lambda r,s:s['wetSel']>0)
show('I1 edge crosses a bounding ring',lambda r,s:s['edgeX']>0)
show('I1 edge in water (m)',lambda r,s:s['edgeInWaterM']>0)
show('I2 wall crosses a bounding ring',lambda r,s:s.get('wallX',0)>0)
show('I2 wall in water (m)',lambda r,s:s.get('wallInWaterM',0)>0)
show('I3 roads off own bank',lambda r,s:s['roadsOff']>0)
show('I3 roads wet',lambda r,s:s['roadsWet']>0)
show('I4 n != expected',lambda r,s:s['n']!=s['nExp'])
show('I4 closed picks',lambda r,s:s['closedPicks']>0)
show('I4 water gates',lambda r,s:s['waterGates']>0)
show('I4 front gates not the bridge',lambda r,s:any(not b for _,b in s['frontGates']))
show('I4 more than one front gate',lambda r,s:len(s['frontGates'])>1)
show('zone not held',lambda r,s:s['zoneNotHeld']>0)
show('between: edge nearer than rule-3m',lambda r,s:r['between'] and s['edgeNear']<s['rule']-300)
show('between: wall nearer than 15 m',lambda r,s:r['between'] and s.get('wallNear',1e9)<1500)
show('between: walls nearer than 149 m by the river',lambda r,s:r['between'] and s.get('apartRiver') is not None and s['apartRiver']<14900)
show('not between: edgeNearFree < rule-3m',lambda r,s:(not r['between']) and s['edgeNearFree'] is not None and s['edgeNearFree']<s['rule']-300, lim=12)
nb2=[(r,s) for r,s in W if not r['between']]
print('  not between',len(nb2),'wall<15m',sum(1 for r,s in nb2 if s.get('wallNear',1e9)<1500),'wall<1m',sum(1 for r,s in nb2 if s.get('wallNear',1e9)<100),'edge<rule-3m',sum(1 for r,s in nb2 if s['edgeNear']<s['rule']-300),'no wall',sum(1 for r,s in nb2 if 'wallNear' not in s))
print('  gates: sum byLand',sum(s.get('byLand',s['nExp']) for r,s in W),'sum n',sum(s['n'] for r,s in W),'mains',sum(s['mains'] for r,s in W),'unserved',collections.Counter(u for r,s in W for u in s['unserved']),'short',sum(s['short'] for r,s in W))
print('  course',collections.Counter(str(s['course'][0]) if s['course'] else 'none' for r,s in W))
# last stages
U=[(r,s) for r in recs if r.get('later') for s in (r.get('stages') or []) if s['k']>=2 and not s.get('walled') and 'strip' in s]
print('--- last (unwalled) stages after a wall, with a bank:',len(U))
def showU(name,f,lim=8):
    bad=[(r,s) for r,s in U if f(r,s)]
    print(f'  {name}: {len(bad)}')
    for r,s in bad[:lim]: print('     ',key(r['o']),{k:s.get(k) for k in ('k','strip','stripSel','stripOpen','closed','closedSel','farCells','longBridges','rings','landCells','askedCells','capped','roadsOff','roadsWet','closedPicks')},r['bridges'])
showU('strip nodes selected',lambda r,s:s['stripSel']>0)
showU('strip nodes not closed on the lattice',lambda r,s:s['stripOpen']>0)
showU('closed nodes selected',lambda r,s:s['closedSel']>0)
showU('closed != strip (long bridges?)',lambda r,s:s['closed']!=s['strip'])
showU('longBridges named',lambda r,s:s['longBridges'])
showU('far land without a standing bridge of a bounding river <= 300 m',lambda r,s:s['farCells']>0 and not any(b['bounding'] and b['lenM']<=300 for b in r['bridges']))
showU('no far land (<0.5 ha = 8 cells?) though a short bridge stands',lambda r,s:s['farCells']*1.0<1 and any(b['bounding'] and b['lenM']<=300 for b in r['bridges']),lim=4)
showU('land off by more than a cell (not capped)',lambda r,s:not s['capped'] and abs(s['landCells']-s['askedCells'])>1.5)
showU('roads off own bank',lambda r,s:s['roadsOff']>0)
showU('roads wet',lambda r,s:s['roadsWet']>0)
showU('closed picks',lambda r,s:s['closedPicks']>0)
print('  strip sizes',sorted(s['strip'] for r,s in U)[:5],'...',sorted(s['strip'] for r,s in U)[-3:], 'bridges>300:',[(key(r['o']),b) for r in recs for b in r.get('bridges',[]) if b['lenM'] and b['lenM']>300][:5])
print('=== table of later walled stages')
import statistics
for r,s in sorted(W,key=lambda x:x[1]['edgeNear']):
    print(which[key(r['o'])][:3],key(r['o'])[:74].ljust(74),'btw' if r['between'] else '   ','edge',s['edgeNear'],s['edgeInWaterM'],'x',s['edgeX'],'free',s['edgeNearFree'],'| wall',s.get('wallNear'),s.get('wallInWaterM'),'x',s.get('wallX'),'apart',s.get('apartRiver'),'| zone',s['zone'],s['zoneNotHeld'],s['zoneInPrevSel'],'| n',s['n'],s.get('byLand'),s.get('share'),'fg',len(s['frontGates']),'course',s['course'][0] if s['course'] else None)
