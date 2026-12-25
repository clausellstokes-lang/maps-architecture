#!/usr/bin/env python3
"""sum.py — reads the closing checker's stores (census/, nudge/, mut/) and the builder's (final/) and prints every figure
the verdict needs. Run: python3 sum.py > results.txt   (check/M0-c-02-close-s10)"""
import json, os, statistics, sys

D = '/home/user/maps-scratch/waves/check-M0-c-02/s10'
B = '/home/user/maps-scratch/waves/build-M0-c-02-s10/final'
towns = json.load(open(D + '/towns.json'))
key = lambda t: '%s-%s-%s' % tuple(t)
own = {key(t) for t in towns['own']}; third = {key(t) for t in towns['third']}; named = {key(t) for t in towns['named']}

def load(d):
    out = {}
    for f in sorted(os.listdir(d)):
        if f.endswith('.json'):
            out[f[:-5]] = json.load(open(os.path.join(d, f)))
    return out

C = load(D + '/census'); N = load(D + '/nudge'); BL = load(B)
fam = lambda r: r['fam'] + ('' if r['config'] == 'default' else ' coarse')

print('== 1. THE REFUSAL CENSUS (S3 untouched; census/)')
print('records %d: own %d of %d, a third of the builder\'s %d of %d, named %d of %d' % (len(C), len(own & C.keys()), len(own), len(third & C.keys()), len(third), len(named & C.keys()), len(named)))
missing = sorted((own | third | named) - C.keys())
print('missing records:', missing)
bad = [(n, r.get('s3'), r.get('threw'), r.get('bugs')) for n, r in C.items() if r.get('s3') != 'ok' or r.get('threw') or r.get('bugs')]
print('REFUSED / THREW / BUGS at S3: %d' % len(bad))
for x in bad: print('   ', x)
print('  nudge/ store (S3 written out): %d records; refused/threw/bugs: %s' % (len(N), [(n, r.get('s3'), r.get('threw'), r.get('bugs')) for n, r in N.items() if r.get('s3') != 'ok' or r.get('threw') or r.get('bugs')]))

print('\n== 2. FALLBACKS (report.course.laid false)')
for n, r in C.items():
    c = r.get('course')
    if c and not c['laid']:
        print('   %s: why=%r held=%s further=%s rungs=%s simplify=%s' % (n, c['why'], c['held'], c['furtherCrossings'], r.get('rungs'), r.get('simplify')))
        m = N.get(n)
        if m and 'course0' in m:
            print('      the course before the checks (nudge/%s): %s' % (n, json.dumps(m['course0'])[:1500]))
nolaid = [n for n, r in C.items() if r.get('s3') == 'ok' and r.get('course') is None]
print('   course null on a committed town (must be none):', nolaid)

print('\n== 3. AGAINST THE BUILDER\'S RECORDS (the sample: n, turning, report.course, simplify, rungs)')
same = diff = 0
for n, r in C.items():
    b = BL.get(n)
    if b is None or r.get('s3') != 'ok': continue
    br = b.get('report') or {}
    ok = b.get('n') == r.get('n') and abs((b.get('turning') or 0) - r['turning']) < 1e-9 and br.get('course') == r.get('course') and br.get('simplify') == r.get('simplify') and br.get('rungs') == r.get('rungs')
    if ok: same += 1
    else:
        diff += 1; print('   DIFFERS %s: n %s/%s turning %s/%s course %s / %s' % (n, b.get('n'), r.get('n'), b.get('turning'), r['turning'], br.get('course'), r.get('course')))
print('   the same %d, different %d (builder refused: %s)' % (same, diff, [n for n in C if n in BL and 'refused' in BL[n]]))

print('\n== 4. THE BARS ON FIRST WALLS (census/, read on the committed chain)')
groups = {}
for n, r in C.items():
    if r.get('s3') == 'ok': groups.setdefault(fam(r), []).append((n, r))
def kind(wall, edge, bar):
    return 'EDGE (the edge turns %.1f there itself)' % edge if edge >= bar else 'COURSE? (the edge turns only %.1f)' % edge
for g, rs in sorted(groups.items()):
    gates = [(n, x) for n, r in rs for x in r['gates']]
    off = [(n, x) for n, x in gates if x.get('off') or not x.get('onVertex')]
    on = [(n, x) for n, x in gates if not x.get('off')]
    laid = {n for n, r in rs if r['course'] and r['course']['laid']}
    print('-- %s: %d towns (%d on their course), %d road gates, %d not a vertex of the wall at their point: %s' % (g, len(rs), len(laid), len(gates), len(off), off[:5]))
    if on:
        for arm in ('t5', 't15', 't70'):
            w = min(on, key=lambda nx: 180 - abs(nx[1][arm]))
            print('   floor angle over %s: least %.1f (%s gate %s; the edge over 70 m there turns %.1f)' % (arm, 180 - abs(w[1][arm]), w[0], w[1]['ordinal'], w[1]['edgeT70']))
        under = [(n, x['ordinal'], round(180 - abs(x[a]), 1), a) for n, x in on for a in ('t5', 't15', 't70') if 180 - abs(x[a]) < 100]
        print('   gates under 100 degrees at any arm:', under)
    out = [(n, x) for n, x in on if x['t70'] > 10]
    print('   road gates outward over 10 degrees (70 m arms): %d of %d' % (len(out), len(on)))
    for n, x in out: print('      %s gate %s: %.1f; %s; laid=%s; %.0f cm from the edge' % (n, x['ordinal'], x['t70'], kind(x['t70'], x['edgeT70'], 10), n in laid, x['toEdge']))
    wg = [(n, x) for n, r in rs for x in r['water']]
    wout = [(n, x) for n, x in wg if x['t70'] > 10]
    print('   water gates: %d; not one edge: %s; outward over 10 degrees: %d' % (len(wg), [(n, x['id']) for n, x in wg if not x['adjacent']], len(wout)))
    for n, x in wout: print('      %s %s: %.1f; %s; chord %.0f m; laid=%s' % (n, x['id'], x['t70'], kind(x['t70'], x['edgeT70'], 10), x['chordCm'] / 100, n in laid))
    cs = [(n, x) for n, r in rs for x in r['corners'] if x['t'] > 60]
    inw = [(n, round(x['t'], 1)) for n, r in rs for x in r['corners'] if x['t'] < -60]
    print('   corners over 60 degrees outward: %d (inward over 60: %s)' % (len(cs), inw))
    for n, x in cs: print('      %s at %s: %.1f; edge over 10/35/70 m arms %.1f/%.1f/%.1f -> %s; to a bank %s cm, to a gate %.0f cm; sides %.0f and %.0f cm; laid=%s' % (n, (x['at']['x'], x['at']['y']), x['t'], x['edgeT10'], x['edgeT35'], x['edgeT70'], kind(x['t'], max(x['edgeT10'], x['edgeT35'], x['edgeT70']), 60), None if x['toBank'] is None else round(x['toBank']), x['toGate'], x['sideBefore'], x['sideAfter'], n in laid))
    tn = sorted(r['turning'] for n, r in rs)
    print('   turning: median %.2f, most %.2f' % (statistics.median(tn), tn[-1]))
    offp = [(n, r['offPlaces'], r['course']['furtherCrossings'] if r['course'] else None, [s for s in r['streets'] if s['off'] or s['atGate'] == 0]) for n, r in rs if r['offPlaces'] > 0 or any(s['atGate'] == 0 for s in r['streets'])]
    print('   streets through the wall off every gate, or not at their own gate: %d towns' % len(offp))
    for x in offp: print('      %s: places %s (the report counts %s) %s' % (x[0], x[1], x[2], json.dumps(x[3])[:400]))
    nb = [(n, round(x['d']), x['inserted']) for n, r in rs for x in r['nearBank']]
    print('   wall points within 12 m of a bank point (gates and banks apart): %s' % nb)
    dep = max(rs, key=lambda nr: nr[1]['departure'])
    print('   departure from the edge: most %.1f cm (%s); over 4000: %s' % (dep[1]['departure'], dep[0], [(n, round(r['departure'], 1)) for n, r in rs if r['departure'] > 4000]))
    print('   nearest to the map\'s border: %.0f cm (%s); outside the frame: %s; runs != 1: %s; sides over 77 m: %s' % (min(r['toBorder'] for n, r in rs), min(rs, key=lambda nr: nr[1]['toBorder'])[0], [n for n, r in rs if not r['insideFrame']], [n for n, r in rs if r['runs'] != 1], sum(r['sidesOver77'] for n, r in rs)))

print('\n== 5. THE NUDGE (nudge/: every point of the edge moved 1 cm, three draws; both ways, sampled every 50 cm)')
ng = {}
for n, r in N.items():
    if 'nudge' in r and r['nudge']['share'] is not None: ng.setdefault(fam(r), []).append((n, r))
pool = []
for g, rs in sorted(ng.items()):
    sh = [r['nudge']['share'] for n, r in rs]; pool += sh
    w = max(rs, key=lambda nr: nr[1]['nudge']['worstCm'])
    print('-- %s: %d towns; mean share beyond 35.6 cm %.3f %%; towns over 3 %%: %s; farthest place %.2f m (%s); beyond 5 m: %s; draws without a line: %s' % (g, len(rs), 100 * sum(sh) / len(sh), [(n, round(100 * r['nudge']['share'], 2)) for n, r in rs if r['nudge']['share'] > 0.03], w[1]['nudge']['worstCm'] / 100, w[0], [(n, round(r['nudge']['worstCm'] / 100, 2)) for n, r in rs if r['nudge']['worstCm'] > 500], [(n, r['nudge']['whys']) for n, r in rs if r['nudge']['whys']]))
if pool: print('   pooled over %d towns (mean of the towns\' shares): %.3f %%' % (len(pool), 100 * sum(pool) / len(pool)))
print('   no nudge figure (no course, or an error):', [(n, r.get('course0'), r.get('nudgeError')) for n, r in N.items() if 'nudge' not in r])
print('   S3 written out against S3 untouched (the same town in both stores): ', end='')
both = [(n, N[n].get('n') == C[n].get('n') and abs((N[n].get('turning') or 0) - (C[n].get('turning') or 0)) < 1e-9 and N[n].get('course') == C[n].get('course')) for n in N if n in C]
print('%d towns, %d the same; different: %s' % (len(both), sum(1 for _, ok in both if ok), [n for n, ok in both if not ok]))

print('\n== 6. THE MUTANTS (mut/)')
sys.path.insert(0, D)
import importlib.util
spec = importlib.util.spec_from_file_location('mut', D + '/mut.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
for mid in m.M:
    p = D + '/mut/' + mid + '.json'
    if not os.path.exists(p): print('   %-4s PENDING  %s' % (mid, m.M[mid][4])); continue
    r = json.load(open(p))
    files = sorted({x.split(' > ')[0] for x in r.get('red', [])})
    print('   %-4s %-8s %s | %s failed of %s | restored %s | %s | first red: %s' % (mid, 'RED' if r.get('rc') not in (0, None) and r.get('failed') else ('GREEN' if r.get('rc') == 0 else '??'), m.M[mid][4], r.get('failed'), (r.get('failed') or 0) + (r.get('passed') or 0), r.get('restored'), ','.join(files), (r.get('red') or [''])[0][:150]))
