# analysis.py: the closing check's reading of its own census stores c/<side>/r-*.jsonl (Tb tree, Bb base, Vb the tree with a
# fall-back a stage, Fb the tree with the foot never read, on the builder's 227 towns; To, Bo on the check's own 188; Tr a repeat).
import json, glob, sys, collections
D = '/home/user/maps-scratch/waves/check-M0-c-04/s16'
def load(side):
    r = {}
    for p in sorted(glob.glob(f'{D}/c/{side}/r-*.jsonl')):
        for l in open(p):
            x = json.loads(l); r[json.dumps(x['o'], sort_keys=True)] = x
    return r
def name(o):
    o = json.loads(o) if isinstance(o, str) else o
    s = f"{o['fix']} {o['seed']}"
    if o.get('river'): s += ' coarse'
    if 'widthM' in o: s += f" at {o['widthM']} m, centre moved"
    if 'area' in o: s += f" ({o['walled']} ha on {o['area']})"
    if 'rings' in o: s += f" growth {o['rings']['growth']}"
    return s
def city(o): return 'area' not in json.loads(o)
def miss(x, k=None):
    return sum(len(s['unserved']) + s['short'] for s in x.get('stages', []) if k is None or s['k'] == k)
def refused(x): return bool(x.get('bugs')) or 'threw' in x or 'stages' not in x
def report(tag, T, B, V=None, F=None, more=None):
    more = {k: v for k, v in (more or {}).items() if v}
    print(f'\n================ {tag}: {len(T)} towns (tree), {len(B)} (base)' + (f', {len(V)} (fall-back)' if V else '') + (f', {len(F)} (foot off)' if F else ''))
    keys = [k for k in T if k in B]
    # --- refusals
    for nm, S in (('base', B), ('tree', T)) + ((('fall-back', V),) if V else ()) + ((('foot off', F),) if F else ()):
        bad = [k for k in S if refused(S[k])]
        print(f'REFUSED on {nm}: {len(bad)} of {len(S)}')
        for k in bad: print('   ', name(k), '|', (S[k].get('bugs') or [S[k].get('threw', 'no stages')])[0][:230])
    # --- roads left out
    both = [k for k in keys if not refused(T[k]) and not refused(B[k])]
    def tot(S, ks): return sum(miss(S[k]) for k in ks), sum(len(s['roads']) for k in ks for s in S[k]['stages']), sum(len(s['unserved']) for k in ks for s in S[k]['stages']), sum(s['short'] for k in ks for s in S[k]['stages'])
    print(f'ROADS LEFT OUT over the {len(both)} towns laid on both sides (missing = unserved + short; roads laid; unserved; short): base {tot(B, both)}, tree {tot(T, both)}', end='')
    if V: print(f", fall-back {tot(V, [k for k in both if k in V and not refused(V[k])])}", end='')
    if F: print(f", foot off {tot(F, [k for k in both if k in F and not refused(F[k])])}", end='')
    for nm, S in more.items(): print(f", {nm} {tot(S, [k for k in both if k in S and not refused(S[k])])} over {len([k for k in both if k in S and not refused(S[k])])} towns", end='')
    print(); cb = [k for k in both if city(k)]; print(f'   at CITY size ({len(cb)} towns): base {tot(B, cb)}, tree {tot(T, cb)}')
    why = collections.Counter(); 
    for k in both:
        for s in T[k]['stages']:
            for u in s['unserved']: why[('tree', s['walled'], u['why'])] += 1
        for s in B[k]['stages']:
            for u in s['unserved']: why[('base', s['walled'], u['why'])] += 1
    print('   unserved by (side, walled stage, why):', dict(sorted(why.items(), key=str)))
    lost = won = served = servedF = 0; rows = []
    for k in both:
        for st in T[k]['stages']:
            kk = st['k']; mt = miss(T[k], kk); mb = miss(B[k], kk)
            if mt > mb:
                n = mt - mb; lost += n
                mv = miss(V[k], kk) if V and k in V and not refused(V[k]) else None
                mf = miss(F[k], kk) if F and k in F and not refused(F[k]) else None
                sv = max(0, min(n, mt - mv)) if mv is not None else 0; sf = max(0, min(n, mt - mf)) if mf is not None else 0
                served += sv; servedF += sf
                bs = [s for s in B[k]['stages'] if s['k'] == kk][0]
                fell = [f for f in (V[k].get('fell') or []) if f['k'] == kk] if V and k in V else []
                others = '; '.join(f"{nm} {miss(S[k], kk)}" for nm, S in more.items() if k in S and not refused(S[k]))
                rows.append((name(k) + ' [' + others + ']', kk, 'walled' if st['walled'] else 'last', f"n {bs['n']}>{st['n']} c {bs['c']}>{st['c']} picks {bs['picks']}>{st['picks']} short {bs['short']}>{st['short']} unserved {len(bs['unserved'])}>{len(st['unserved'])}", '; '.join(f"pick {u['ord']} {u['why']}{'/' + ','.join(sorted(set(u['faults']))) if u.get('faults') else ''}{' (outside)' if u['out'] else ''}" for u in st['unserved']), n, mv, mf, sv, fell))
            elif mb > mt: won += mb - mt
    print(f'   LOST by the round, stage by stage: {lost}; WON: {won}; net {lost - won}. Of the lost, served by a fall-back a stage (the stage asked again with no foot, the run with fewer unserved kept): {served}; served with the foot never read: {servedF}')
    for r in rows: print(f"   | {r[0]} | stage {r[1]} ({r[2]}) | {r[3]} | {r[4]} | lost {r[5]} | missing with the fall-back {r[6]}, with no foot {r[7]} | the fall-back serves {r[8]} | {r[9]}")
    # --- foot metres
    for nm, S in (('base', B), ('tree', T)) + ((('fall-back', V),) if V else ()) + ((('foot off', F),) if F else ()):
        ks = [k for k in both if k in S and not refused(S[k])]
        print(f"FOOT on {nm}: {sum(S[k].get('foot15', 0) for k in ks)} m within 15 m of a wall and over 60 m from a gate; {sum(S[k].get('foot40', 0) for k in ks)} m within 40 m and over 80 m from a gate; of {sum(S[k].get('roadM', 0) for k in ks)} m of later main road; route.nodes {sum(S[k].get('routeNodes') or 0 for k in ks)}; worst town {max(((S[k].get('foot15', 0), name(k)) for k in ks), default=None)}")
    # --- two walls
    two = [k for k in both if 'walls2' in T[k]]
    twoB = [k for k in both if 'walls2' in B[k]]
    print(f"TWO WALLS: {len(two)} towns on the tree, {len(twoB)} on the base; at CITY {len([k for k in two if city(k)])}")
    for size, ks in (('CITY', [k for k in two if city(k)]), ('small', [k for k in two if not city(k)])):
        near = [k for k in ks if T[k]['stages'][1].get('shared') is not None]
        shares = [k for k in near if T[k]['stages'][1]['shared']['st']]
        allnear = [k for k in near if (T[k]['stages'][1]['shared']['why'] or '').startswith('all of')]
        fell = [k for k in near if not T[k]['stages'][1]['shared']['st'] and T[k]['stages'][1]['shared']['why'] and not (T[k]['stages'][1]['shared']['why'] or '').startswith('all of')]
        waist = [k for k in near if not T[k]['stages'][1]['shared']['st'] and not T[k]['stages'][1]['shared']['why']]
        wasNear = [k for k in ks if k in B and 'walls2' in B[k] and B[k]['walls2']['nearOffM'] + B[k]['walls2']['onM'] > 200]
        print(f"  {size}: {len(ks)} two-walled; a `shared` record {len(near)}; share a line {len(shares)}; all near {len(allnear)}; waists alone {len(waist)}; KEEP TWO LINES where a stretch was read {len(fell)}; on the base {len(wasNear)} ran nearer than 150 m over more than 200 m")
        for k in fell: print('     two lines:', name(k), '|', T[k]['stages'][1]['shared']['why'], '| course', T[k]['stages'][1].get('course'), '| least', T[k]['walls2']['least'], 'nearOff', T[k]['walls2']['nearOffM'])
        if shares:
            L = [sum(x[0] for x in T[k]['stages'][1]['shared']['st']) for k in shares]; W = [w for k in shares for x in T[k]['stages'][1]['shared']['st'] for w in x[1:]]
            R = sorted((T[k]['walls2']['ratio'], name(k), T[k]['stages'][1]['shared']['addedHa']) for k in shares)
            print(f"     shared {min(L)} to {max(L)} m; wedges {min(W)} to {max(W)} degrees; land held / asked {R[0][0]} to {R[-1][0]}; outside 3 %: {[(r[1], r[0], 'added ' + str(r[2])) for r in R if abs(r[0] - 1) > 0.03]}")
            print(f"     stretch as laid against both walls' edges (bothM - stretches), worst: {max(abs(T[k]['walls2']['bothM'] - sum(x[0] for x in T[k]['stages'][1]['shared']['st'])) for k in shares)} m; walls not one closed run each: {[name(k) for k in ks if T[k]['walls2']['runs'] != [1, 1]]}")
        P = [(p[0], name(k), p) for k in ks for p in T[k]['walls2']['pieces']]
        badP = [p for p in P if p[0] < 7 or p[2][1] < 1 or p[2][2] < 1]
        print(f"     pieces between the walls: {len(P)}; least wide land {min(P)[0] if P else None} ha ({min(P)[1] if P else ''}); under 7 ha or without a gate in or out: {len(badP)} {[(p[1], p[2]) for p in badP][:12]}")
        PB = [(p[0], name(k), p) for k in ks if k in B and 'walls2' in B[k] for p in B[k]['walls2']['pieces']]
        print(f"     on the base: {len(PB)} pieces, under 7 ha or gateless {len([p for p in PB if p[0] < 7 or p[2][1] < 1 or p[2][2] < 1])}")
        print(f"     gates of the later wall within 60 m of another gate: {[(name(k), T[k]['walls2']['twins']) for k in ks if T[k]['walls2']['twins']]}; base {[(name(k), B[k]['walls2']['twins']) for k in ks if k in B and 'walls2' in B[k] and B[k]['walls2']['twins']]}")
        print(f"     loose strip runs (m): tree {sorted(x for k in ks for x in T[k]['walls2']['loose'])[-8:]}; least distance between the walls off the shared line: {sorted((T[k]['walls2']['least'], name(k)) for k in ks)[:6]}")
        nc = [(name(k), T[k]['stages'][1].get('course')) for k in ks if T[k]['stages'][1].get('course') and not T[k]['stages'][1]['course'][0]]
        print(f"     second walls not on their course: tree {len(nc)}"); [print('        ', x) for x in nc]
        ncb = [(name(k), B[k]['stages'][1].get('course')) for k in ks if k in B and len(B[k].get('stages', [])) > 1 and B[k]['stages'][1].get('course') and not B[k]['stages'][1]['course'][0]]
        print(f"     second walls not on their course: base {len(ncb)}"); [print('        ', x) for x in ncb]
        fc = [(name(k), T[k]['stages'][1]['course'][2]) for k in ks if T[k]['stages'][1].get('course') and T[k]['stages'][1]['course'][2]]
        print(f"     roads through the later wall off every gate (furtherCrossings): tree {fc}; base {[(name(k), B[k]['stages'][1]['course'][2]) for k in ks if k in B and len(B[k].get('stages', [])) > 1 and B[k]['stages'][1].get('course') and B[k]['stages'][1]['course'][2]]}")
    water = [(nm, name(k), s.get('course')) for nm, S in (('base', B), ('tree', T)) for k in S for s in S[k].get('stages', []) if s.get('course') and 'water' in str(s['course'][1])]
    print(f"COURSES THAT NAME WATER: {len(water)}"); [print('    ', w) for w in water]
    same = [k for k in both if T[k].get('dig') == B[k].get('dig')]
    print(f"DIGEST the base's: {len(same)} of {len(both)}; of the towns with one wall {len([k for k in same if 'walls2' not in T[k]])} of {len([k for k in both if 'walls2' not in T[k]])}; of two-walled towns with no `shared` record {len([k for k in same if 'walls2' in T[k] and T[k]['stages'][1].get('shared') is None])} of {len([k for k in both if 'walls2' in T[k] and T[k]['stages'][1].get('shared') is None])}")
    if V:
        t = sorted(((sum(x['readMs'] + x['againMs'] for x in V[k].get('t2', [])), name(k)) for k in V if V[k].get('t2')), reverse=True)
        print(f"THE SECOND PASS (read + edge again + read), ms a town, {len(t)} towns: worst {t[:4]}, median {t[len(t) // 2] if t else None}")
    print(f"ms a town: tree {sum(T[k]['ms'] for k in keys) // max(1, len(keys))}, base {sum(B[k]['ms'] for k in keys) // max(1, len(keys))}")
if __name__ == '__main__':
    Tb, Bb, Vb, Fb, To, Bo, Tr, Wb, Ub, Sb = (load(s) for s in ('Tb', 'Bb', 'Vb', 'Fb', 'To', 'Bo', 'Tr', 'Wb', 'Ub', 'Sb'))
    if Tb and Bb: report("THE BUILDER'S 227 TOWNS", Tb, Bb, Vb or None, Fb or None, {'foot in walled stages alone': Wb, 'foot in the last stage alone': Ub, 'no second pass': Sb})
    if Tb and Sb:
        print('\n================ THE SECOND PASS (tree against the tree without it), two-walled towns')
        for k in Tb:
            if k not in Sb or 'walls2' not in Sb[k] or refused(Sb[k]): 
                if k in Sb and refused(Sb[k]) != refused(Tb[k]): print('   refusal differs:', name(k), 'without', Sb[k].get('bugs'), 'with', Tb[k].get('bugs'))
                continue
            ss = Sb[k]['stages'][1].get('shared'); ts = Tb[k]['stages'][1].get('shared') if not refused(Tb[k]) and len(Tb[k]['stages']) > 1 else None
            if ss and ss['st']:
                tag = 'REFUSED WITH IT' if refused(Tb[k]) else 'FALLS BACK WITH IT' if not (ts and ts['st']) else ''
                print(f"   {name(k)}: without the second pass held/asked {Sb[k]['walls2']['ratio']}; with it {Tb[k].get('walls2', {}).get('ratio')} (added {ts and ts['addedHa']} ha) {tag} {'' if not tag else (ts and ts['why'])}")
    if To and Bo: report("THE CHECK'S OWN 188 TOWNS", To, Bo)
    if Tr: print('\nREPEAT: digests equal', sum(1 for k in Tr if k in Tb and Tr[k].get('dig') == Tb[k].get('dig')), 'of', len(Tr), [name(k) for k in Tr if k not in Tb or Tr[k].get('dig') != Tb[k].get('dig')])
