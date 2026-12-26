#!/usr/bin/env python3
"""sum.py: what the chain found, in one text (D/summary.txt): the mutants, NEAR, the reds classed, the scan tests, the census."""
import json, glob, os, statistics, collections
D = '/home/user/maps-scratch/waves/check-M0-c-04/s15'
out = []
P = out.append
def rc(f):
    try: return open(f).read().strip()
    except Exception: return 'none'
# ---- mutants
import importlib.util
vs = sorted(glob.glob(D + '/mut/*.verdict'))
P(f'## MUTANTS: {len(vs)} verdicts; killed {sum(open(v).read().startswith("killed") for v in vs)}; survived {sum(open(v).read().startswith("SURVIVED") for v in vs)}; errors {sum(open(v).read().startswith("ERROR") for v in vs)}; not restored {sum("NOT RESTORED" in open(v).read() for v in vs)}')
for v in vs: P(f'{os.path.basename(v)[:-8]:6} {open(v).read().strip()[:330]}')
# ---- NEAR
P('\n## NEAR (tools/session/near.sh, full strength): rc ' + rc(D + '/near.rc'))
try: P(open(D + '/near.log').read().strip()[:200])
except Exception: P('no near.log')
near = {}
for j in glob.glob(D + '/near/*.json'):
    try: r = json.load(open(j))
    except Exception: continue
    for t in r['testResults']:
        f = t['name'].split('/plat/')[-1]
        for a in t['assertionResults']: near[(f, a['fullName'])] = (a['status'], ' '.join((a.get('failureMessages') or [''])[0].split())[:260])
def side(s):
    m = {}
    for j in glob.glob(f'{D}/reds/{s}/*.json'):
        try: r = json.load(open(j))
        except Exception: continue
        for t in r['testResults']:
            f = t['name'].split('/plat/')[-1]
            for a in t['assertionResults']: m[(f, a['fullName'])] = (a['status'], ' '.join((a.get('failureMessages') or [''])[0].split())[:260])
    return m
tree, plain = side('tree'), side('plain')
try: base = [l for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j3b.txt') if '|' in l]
except Exception: base = []
def listed(f, name):
    short = f.replace('packages/', '')
    for l in base:
        parts = [x.strip() for x in l.split('|')]
        if parts[0] == short and (parts[1] in name or name in parts[1] or parts[1][:60] in name): return True
    return False
reds = sorted(k for k, v in near.items() if v[0] == 'failed')
P(f'\n## NEAR REDS: {len(reds)} (alone = the file run alone at NEAR\'s seed in the tree; plain = the same in the mirror with the plain cells; j3b = on the base list by file and title)')
for k in reds:
    P(f'- {k[0]} > {k[1][:230]}\n    alone: {tree.get(k, ("not run",))[0]} | plain: {plain.get(k, ("not run",))[0]} | j3b: {"yes" if listed(*k) else "no"}\n    near: {near[k][1]}\n    plain says: {plain.get(k, ("", ""))[1][:200]}')
extra = sorted(k for k, v in plain.items() if v[0] == 'failed' and near.get(k, ('',))[0] != 'failed')
P(f'\n## RED IN THE PLAIN MIRROR ONLY (green in NEAR): {len(extra)}')
for k in extra: P(f'- {k[0]} > {k[1][:200]} :: {plain[k][1][:160]}')
flaky = sorted(k for k in reds if tree.get(k, ('',))[0] == 'passed')
P(f'\n## RED IN NEAR, GREEN ALONE (load flakes): {len(flaky)}')
for k in flaky: P(f'- {k[0]} > {k[1][:200]}')
# ---- scan tests
P('\n## SCAN TESTS (J812) at PLAT_FUZZ_RUNS=1000: rc ' + rc(D + '/scan1000.rc'))
try: P('\n'.join(open(D + '/scan1000.log').read().strip().splitlines()[-8:]))
except Exception: P('no log')
# ---- census
def census(name):
    recs = []
    for j in sorted(glob.glob(f'{D}/{name}/*.json')):
        try: recs.append(json.load(open(j)))
        except Exception: recs.append({'name': j, 'threw': 'unreadable record'})
    rcs = collections.Counter(rc(f) for f in glob.glob(f'{D}/{name}/*.rc'))
    P(f'\n## CENSUS {name}: {len(recs)} records; exit codes {dict(rcs)}')
    fam = collections.defaultdict(list)
    for r in recs: fam[r.get('name', '?') + ' ' + r.get('upTo', '')].append(r)
    for f, rs in sorted(fam.items()):
        bugs = [f"{r['seed']}: {r['bugs']}" for r in rs if r.get('bugs')]
        threw = [f"{r.get('seed')}: {r['threw'][:300]}" for r in rs if r.get('threw')]
        warn = [f"{r['seed']}: {r['warn']}" for r in rs if r.get('warn')]
        rib = [r for r in rs if r.get('ribbon')]
        given = sum(1 for r in rs for c in r.get('given', []) if c is not None)
        P(f'- {f}: {len(rs)} towns; refused (bugs) {len(bugs)}; threw {len(threw)}; with warnings {len(warn)}; ribbons {len(rib)}; folded {sum(1 for r in rs if r.get("folded"))}; capped {sum(1 for r in rs if r.get("capped"))}; given lanes refused {given}')
        for x in bugs + threw + warn: P('    ' + str(x)[:600])
        if not rib: continue
        med = lambda xs: (round(statistics.median(xs), 3), round(min(xs), 3), round(max(xs), 3)) if xs else None
        P(f'    asked ha {med([r["askedHa"] for r in rib])}; land short > 1 ha {sum(1 for r in rib if r["askedHa"] - r["addedHa"] - r["looseHa"] > 1)}; largest part {med([r["largest"] for r in rib if "largest" in r])}; two largest {med([r["two"] for r in rib if "two" in r])}; bare gates {med([r["bare"] for r in rib if "bare" in r])}; bare with land {sum(r.get("bareWithLand", 0) for r in rib)}; weighed without land {sum(r.get("weighedNoLand", 0) for r in rib)}; beyond reach {sum(r.get("beyondReach", 0) for r in rib)}; rank order broken {sum(1 for r in rib if r.get("rankOrderOk") is False)}')
        rows = [x for r in rib for x in r.get('rows', {}).get('laid', [])]
        P(f'    rows {len(rows)} on {sum(1 for r in rib if r.get("rows", {}).get("laid"))} towns, dropped {sum(r.get("rows", {}).get("dropped", 0) for r in rib)}; length m {med([x["lenM"] for x in rows])}; rows part of asked {med([sum(x["ha"] for x in r.get("rows", {}).get("laid", [])) / r["askedHa"] for r in rib])}; row lane off the edge m (max) {max([r.get("geo", {}).get("rowLaneOffEdgeM", 0) for r in rib])}')
        cl = [x for r in rib for x in r.get('clusters', {}).get('stand', [])]
        P(f'    clusters standing {len(cl)} ({med([len(r.get("clusters", {}).get("stand", [])) for r in rib])} a town), left for a later road {sum(len(r.get("clusters", {}).get("left", [])) for r in rib)}; part of asked {med([r["looseHa"] / r["askedHa"] for r in rib])}; ha each {med([x["ha"] for x in cl])}; kinds {dict(collections.Counter(x["kind"] for x in cl))}; large {sum(1 for x in cl if x["large"])}')
        g = [r['geo'] for r in rib if 'geo' in r and r.get('loose', 0) > 0]
        fin = lambda xs: [x for x in xs if x is not None and x < 1e9]
        P(f'    least m: ring-outline {min(fin([x["ringOutlineM"] for x in g]), default=None)}; ring-wall {min(fin([x["ringWallM"] for x in g]), default=None)}; ring-ring {min(fin([x["ringRingM"] for x in g]), default=None)}; lane-lane {min(fin([x["laneLaneM"] for r in rib if "geo" in r for x in [r["geo"]]]), default=None)}; rings inside the outline {sum(x["ringInOutline"] for x in g)}')
        P(f'    streets of the last stage: farthest vertex off the land, the rings and the given lanes m (max) {max([r.get("geo", {}).get("streetOffLandM", 0) for r in rib])}; off the edge alone m (max) {max([r.get("geo", {}).get("streetOffEdgeAloneM", 0) for r in rib])}')
        pc = [c for r in rs for c in r.get('perCluster', [])]
        if pc:
            nd = collections.Counter(len(c['districts']) for c in pc)
            P(f'    clusters in S6: {len(pc)} rings; districts a ring {dict(sorted(nd.items()))}; unowned points {sum(c["unowned"] for c in pc)} of {sum(c["points"] for c in pc)}; two-district rings under 2 ha: {sum(1 for c in pc if len(c["districts"]) >= 2 and c["ha"] <= 2.05)} of {sum(1 for c in pc if c["ha"] <= 2.05)}')
            if any('s8' in r for r in rs):
                bl = [d.get('blocks') for c in pc for d in c['districts'] if d.get('blocks') is not None]
                P(f'    S8: blocks a cluster district {med(bl)}; districts with no block {sum(1 for b in bl if b == 0)}; S8 refused {sum(len(r.get("s8", {}).get("refused", [])) for r in rs)}: {[x for r in rs for x in r.get("s8", {}).get("refused", [])][:12]}')
                for r in rs:
                    for c in r.get('perCluster', []): P(f'      {r["name"]} {r["seed"]}: ring {c["ha"]:.2f} ha -> ' + ', '.join(f'{d["id"]} {d["kind"]} {d["ha"]:.2f} ha {d.get("blocks")} blocks' for d in c['districts']) + (f' ; unowned {c["unowned"]}/{c["points"]}' if c['unowned'] else ''))
for n in ('census-tree', 'census-s8', 'census-plain'): census(n)
open(D + '/summary.txt', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out)[:3000])
