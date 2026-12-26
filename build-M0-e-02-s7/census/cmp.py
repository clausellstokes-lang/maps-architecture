import json, sys
n, a, b = (sys.argv[1:] + ['B', 'T'])[:3]
A, B = [{r['id']: r for r in json.load(open(f'{n}-{t}.json'))} for t in (a, b)]
mv = sorted(i for i in A if A[i]['dB'] != B[i]['dB'])
print('moved', len(mv), 'of', len(A), '; output moved though the river did not', [i for i in A if i not in mv and (A[i]['dOut'], A[i]['dT']) != (B[i]['dOut'], B[i]['dT'])])
f = lambda r: bool(r.get('points')) or r.get('grow', 0) > 1.6 or (r.get('share') or 0) > 1/3
print('moved without a fault by this measure', [i for i in mv if not f(A[i])], '; a fault left as it was', [i for i in A if f(A[i]) and i not in mv])
for k, g in (('points', lambda r: r.get('points') or None), ('share', lambda r: r.get('share') if (r.get('share') or 0) > 1/3 else None), ('grow', lambda r: r.get('grow') if r.get('grow', 0) > 1.5 else None)): print(k, 'after', [(i, g(B[i])) for i in B if g(B[i])])
print('core lost', [i for i in A if A[i]['rivers'][0]['reachesCore'] and not B[i]['rivers'][0]['reachesCore']], 'fit changed', [i for i in A if A[i]['rivers'][0]['fits'] != B[i]['rivers'][0]['fits']], 'attempt changed', [i for i in A if A[i]['rivers'][0]['attempt'] != B[i]['rivers'][0]['attempt']], 'cut past the cap', [i for i in B if B[i]['rivers'][0]['maxCarveCm'] > 400], 'req changed', [i for i in A if A[i]['req'] != B[i]['req']])
print('sites', sum(A[i]['sites'] for i in A), sum(B[i]['sites'] for i in A), 'outfalls', sum(A[i]['outfalls'] for i in A), sum(B[i]['outfalls'] for i in A), 'river ms', round(sum(A[i]['ms'] for i in A) / len(A)), round(sum(B[i]['ms'] for i in A) / len(A)))
json.dump(mv, open(f'{n}-moved.json', 'w'))
