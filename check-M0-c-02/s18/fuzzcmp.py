# fuzzcmp.py: the checker's 900 made squares, base against new (fuzz-base.jsonl, fuzz-new.jsonl)
import json
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
B = {r['seed']: r for r in map(json.loads, open(S + 'fuzz-base.jsonl'))}; N = {r['seed']: r for r in map(json.loads, open(S + 'fuzz-new.jsonl'))}
def tally(R):
    T = dict(squares=len(R), thrown=0, notTwice=0, laid=0, gates=0, left=0, bentUntold=0, bentUntoldBesideLeft=0, bentTold=0, pointCorners=0, spikes=0, longX=0, longUntold=0, slantNotLong=0, wet=0, why={})
    for r in R.values():
        if 'thrown' in r: T['thrown'] += 1; continue
        T['notTwice'] += not r['twice']
        if 'why' in r: T['why'][r['why']] = T['why'].get(r['why'], 0) + 1; continue
        T['laid'] += 1; T['gates'] += len(r['gates']); T['left'] += sum(g['left'] for g in r['gates'])
        bent = [g for g in r['gates'] if not g['left'] and abs(g['turn']) > 1]
        T['bentUntold'] += sum(not g['told'] for g in bent); T['bentUntoldBesideLeft'] += sum(not g['told'] and g['besideLeft'] for g in bent); T['bentTold'] += sum(g['told'] for g in bent)
        T['pointCorners'] += len(r['corners']); T['spikes'] += sum(c['off'] <= 100 and max(c['a'], c['b']) >= 1200 and not c['nextEnd'] for c in r['corners'])
        T['longX'] += sum(x['long'] for x in r['xs']); T['longUntold'] += sum(x['long'] and not x['slant'] for x in r['xs']); T['slantNotLong'] += sum(x['slant'] and not x['long'] for x in r['xs'])
        T['wet'] += r['deepest'] > 3
    return T
tb, tn = tally(B), tally(N)
for k in tb: print(f'  {k:22} base {str(tb[k]):>40}   new {str(tn[k]):>40}')
same = [s for s in B if B[s].get('hash') == N[s].get('hash')]
print('the same bytes:', len(same), 'of', len(B))
lost = [s for s in B if 'points' in B[s] and 'points' not in N[s]]; gained = [s for s in B if 'points' not in B[s] and 'points' in N[s]]
print('a course lost:', [(s, N[s].get('why') or N[s].get('thrown')) for s in lost], '; gained:', [(s, B[s].get('why')) for s in gained])
def clean(r): return 'points' in r and not any(g['left'] for g in r['gates']) and not any(x['long'] for x in r['xs']) and not r['corners']
odd = [s for s in B if clean(B[s]) and B[s]['hash'] != N[s]['hash']]
print("squares with every gate placed, no long crossing and no point corner over 60 on the base (today's bytes asked):", sum(clean(r) for r in B.values()), '; of them moved:', odd[:30])
print('new: sides over water (deeper than 3 cm):', [(s, N[s]['deepest']) for s in N if N[s].get('deepest', 0) > 3][:20])
print('new: long crossings left:', [(s, [(x['l'], x['w'], x['slant']) for x in N[s]['xs'] if x['long']]) for s in N if any(x['long'] for x in N[s].get('xs', []))][:30])
pin = [(s, sum(1 for l in N[s]['layings'] if l[0] == 0 and l[1] == 0), sum(x['long'] for x in B[s].get('xs', []))) for s in N if 'layings' in N[s]]
print('new: laid on more lines than 1 + 3 a long crossing of the base + 1:', [p for p in pin if p[1] > 2 + 3 * p[2]][:20])
print('new: squared (shores told) squares:', sum(1 for s in N if N[s].get('shores', 0) > 0 and B[s].get('shores', 0) == 0), '; worse at a squared square (more left gates than the base):', [(s) for s in N if 'gates' in N[s] and 'gates' in B[s] and any(x['long'] for x in B[s]['xs']) and sum(g['left'] for g in N[s]['gates']) > sum(g['left'] for g in B[s]['gates'])][:20])
