# sum.py <store dir>: the census read (the checker's own).
import json, sys, glob, statistics
recs = [json.load(open(f)) for f in sorted(glob.glob(sys.argv[1] + '/*.json'))]
print(len(recs), 'records')
threw = [r for r in recs if 'threw' in r]; print('threw:', [(r['name'], r['threw'][:120]) for r in threw])
ref = [r for r in recs if r.get('refusals') or r.get('bugs')]
print('refused or bug:', len(ref))
for r in ref: print('  ', r['name'], '|', r['bugs'], '|', [x[:110] for x in r['refusals']])
ok = [r for r in recs if 'nd' in r]
print('reach S6:', len(ok), ' ribbon:', sum(r['ribbon'] for r in ok), ' not ribbon:', [r['name'] for r in ok if not r['ribbon']][:40])
rb = [r for r in ok if r['ribbon']]
print('S6 warnings:', [(r['name'], r['s6warn']) for r in ok if r['s6warn']])
print('unowned>0:', [r['name'] for r in ok if r['unowned']], ' landNoOwnerInPerim>0:', [(r['name'], r['landNoOwnerInPerim']) for r in ok if r['landNoOwnerInPerim']])
print('twoSided>0:', [(r['name'], r['twoSided']) for r in ok if r['twoSided']], ' noFace>0:', [r['name'] for r in ok if r['noFace']], ' workCut:', [r['name'] for r in ok if r['workCut']])
off = [(r['name'], r['inside'], r['nd']) for r in ok if abs(r['inside'] - r['nd']) > 1]
print('inside not within one of nd:', off)
print('apart != outside:', [(r['name'], len(r['apart'] or []), r['outside']) for r in ok if r['apart'] is not None and len(r['apart']) != r['outside']])
print('districts != inside+outside:', [(r['name'], r['districts'], r['inside'], r['outside']) for r in ok if r['districts'] != r['inside'] + r['outside']])
lo = [r['leastOutM2'] for r in rb if r['leastOutM2'] is not None]
print('least district outside (m2): min', min(lo) if lo else None, ' under 1000:', [(r['name'], r['leastOutM2']) for r in rb if r['leastOutM2'] is not None and r['leastOutM2'] < 1000])
print('perimeter is the boundary on ribbon towns:', sum(r['perimIsBoundary'] for r in rb), 'of', len(rb), ' not:', [(r['name'], r['perimDist']) for r in rb if not r['perimIsBoundary']][:10])
print('non-ribbon perimeter distance (cm):', [(r['name'], r['perimDist']) for r in ok if not r['ribbon']][:10])
bad = [(r['name'], r['hinterInPerimM2'], round(r['leftOpen']['areaCm2'] / 1e4)) for r in rb if r['leftOpen'] is not None and abs(r['hinterInPerimM2'] - r['leftOpen']['areaCm2'] / 1e4) > 2]
print('hinterland land inside the perimeter != leftOpen:', bad[:12], len(bad))
print('hinterland inside the last wall and the perimeter (m2) > 0:', [(r['name'], r['hinterInWallM2']) for r in rb if r['hinterInWallM2'] > 0][:10])
lp = [r['leftOpen']['parts'] for r in rb if r['leftOpen']]; la = [r['leftOpen']['areaCm2'] / 1e8 for r in rb if r['leftOpen']]
if lp: print('leftOpen parts median, most:', statistics.median(lp), max(lp), ' most ha:', round(max(la), 3))
print('dropped seeds towns:', sum(1 for r in ok if r['dropped']))
