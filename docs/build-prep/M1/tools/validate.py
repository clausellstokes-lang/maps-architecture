#!/usr/bin/env python3
"""The validator of M1's build spec (part E). Reads M1-index.json (the plan) and, with --full, work/*.json (the items),
and prints one RED line per fault; exit 1 on any. --self-test plants one fault of each kind and requires each caught.
Index: {items:[{id,title,package,group,owns[],clauses[],handdowns[],compounding[],gaps[],shares[],bars[],dependsOn[],
waitsFor[],hours,wave,kind,movesOutput?,declaredShift?,firstPicture?}], ruledOut:{"clause:17":"why",...}, firstGolden:id}
Work item adds: sections[],builds,interfaces[],extends["@plat/x:Name"],creates["@plat/x:Name"],tests[{id,what}],
exitBars[{bar,when,id?}],defers[],checker,scopeNotes{word:why}. A clause, hand-down, share or bar is carried by its index item."""
import json, os, re, sys, glob, copy
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.dirname(os.path.dirname(os.path.dirname(F)))
load = lambda p: json.load(open(os.path.join(F, p)))
LATER = {r'\bWeb(GL|GPU)\b': 'M4', r'\bPixi': 'M4', r'\bundo\b|\bredo\b': 'M2a', r'\bGeoJSON\b': 'M3a', r'\bUVTT\b|\bdd2vtt\b': 'M3b',
         r'\bparchment\b': 'M2b', r'\bNew random\b': 'M2a', r'\bS9b\b|\bS7c\b': 'M5', r'\bS12c\b': 'M2b', r'\bfloor plans?\b|\binteriors?\b': 'M6-P',
         r'\bsewer network\b': 'M6-U', r'\broof forms?\b': 'M2b', r'\bepoch step': 'M6-E', r'\bcompound site plans?\b': 'M2b', r'\bfrozenImport\b': 'M3a'}
# folders that M0's last rounds change, and the only items that may own a path there (M1.md section 11, choices row M1-C-0062)
LASTROUNDS = {'plat/packages/layout/src/growth/': {'M1-net-04', 'M1-net-10'}, 'plat/packages/layout/src/backbone/': {'M1-net-05'},
              'plat/packages/layout/src/enceinte/': {'M1-wall-01', 'M1-wall-04', 'M1-wall-05'}, 'plat/packages/layout/src/siting/': {'M1-sit-07'},
              'plat/packages/layout/src/districts/': {'M1-dist-01'}, 'plat/packages/layout/src/infill/': {'M1-dist-02'}, 'plat/packages/site/src/water/': {'M1-site-06'}}
KEYS = [('clauses', 'clause'), ('handdowns', 'handdown'), ('compounding', 'compounding'), ('gaps', 'gap'), ('shares', 'share'), ('bars', 'bar')]

def universe():
    u = {}
    p = 'scope-2026-12-22.json'
    u['clause'] = {str(c['n']): c for c in load(p)['clauses'] if c['mark'] != 'struck'}
    h = load('handdowns-2026-12-22.json')
    u['handdown'] = {r['id']: r for r in h['handdowns'] if not r.get('closed')}; u['compounding'] = {r['id']: r for r in h['compounding']}; u['gap'] = {r['id']: r for r in h['gaps']}
    u['share'] = {s['id']: s for s in load('refresh/shares.json')['shares'] if s['owedAtM1']}
    u['bar'] = {b['id']: b for b in load('refresh/bars.json')['bars']}
    return u

def intree(p): return os.path.exists(os.path.join(R, p))

def folders(x):
    """the module and test folders of the packages that the texts of x name: 'site/src/water/', 'plat/packages/site/src/water/', 'bench/src/cost'"""
    if isinstance(x, dict): return set().union(*map(folders, x.values()))
    if isinstance(x, list): return set().union(*map(folders, x))
    if not isinstance(x, str): return set()
    return {f"plat/{'' if p == 'bench' else 'packages/'}{p}/{s}/{f}/" for p, s, f in re.findall(r'(?<![\w/.-])(?:plat/)?(?:packages/)?([a-z]+)/(src|test)/([\w-]+)(?![\w-]|\.[a-z])', x)}

def check(ix, work, u, exports, m0, there=intree):
    red, items = [], ix['items']
    ids = {}
    for i in items:
        if i['id'] in ids: red.append(f"id {i['id']} twice")
        ids[i['id']] = i
        if not re.fullmatch(r'M1-[a-z]+-\d\d[a-z]?', i['id']): red.append(f"id {i['id']} is not M1-<piece>-<nn>")
        if not i.get('owns'): red.append(f"{i['id']} owns no file")
        if not (0 < float(i.get('hours', 0)) <= 8): red.append(f"{i['id']} hours {i.get('hours')} (a sitting is at most 8)")
    own = sorted((p.rstrip('/').replace('/**', ''), i['id']) for i in items for p in i.get('owns', []))
    where = {}
    for p, a in own:
        if not p.startswith('plat/'): red.append(f'{a} owns {p}, outside plat/')
        if p in where: red.append(f'path {p} owned by {where[p]} and {a}')
        where[p] = a
    for p, a in own:
        q = p
        while '/' in q:
            q = q.rsplit('/', 1)[0]
            if q in where and where[q] != a: red.append(f'path {p} ({a}) lies under {q} ({where[q]})')
            elif q in where: red.append(f'{a} owns {p} and its parent {q}')
    raw = {p: i['id'] for i in items for p in i.get('owns', [])}
    whole = tuple(p for p in raw if p.endswith('/'))
    made = lambda d: there(d) or d.startswith(whole) or d + 'index.ts' in raw  # in the tree, or the plan makes the folder
    for p, a in raw.items():
        for d, own1 in LASTROUNDS.items():
            if (p.startswith(d) or p.endswith('/') and d.startswith(p)) and a not in own1: red.append(f"{a} owns {p}; only {', '.join(sorted(own1))} may own a path under {d}, which M0's last rounds change")
        m = re.match(r'(plat/(?:packages/[\w-]+|bench)/)src/.', p)
        up1 = p.rstrip('/').rsplit('/', 1)[0] + '/'
        if m and there(m.group(1) + 'package.json') and not made(up1): red.append(f'{a} owns {p}, but the folder {up1} is not in the tree and no item makes it')
    for x in items + (work or []):
        for d in sorted(folders(x)):
            if not made(d) and not there(d[:-1] + '.ts') and not any(p.startswith(d) or p == d[:-1] + '.ts' for p in raw): red.append(f"{x['id']} names the folder {d}, which is not in the tree and no item makes")
    for i in items:
        for p in i.get('restates', []):
            if not there(p): red.append(f"{i['id']} restates {p}, which is not in the tree")
    anc, state = {}, {}
    def up(i, path=()):
        if i in path: red.append('cycle: ' + ' > '.join(path[path.index(i):] + (i,))); return set()
        if i in anc: return anc[i]
        s = set()
        for d in ids[i].get('dependsOn', []):
            if d in ids: s |= {d} | up(d, path + (i,))
        anc[i] = s
        return s
    for i in items:
        for d in i.get('dependsOn', []):
            if d not in ids: red.append(f"{i['id']} depends on {d}, no M1 item (an M0 item or a crossing goes in waitsFor)")
            elif ids[d]['wave'] >= i['wave']: red.append(f"{i['id']} (wave {i['wave']}) stands no later than its dependency {d} (wave {ids[d]['wave']})")
        for d in i.get('waitsFor', []):
            if d.startswith('M0-') and d not in m0: red.append(f"{i['id']} waits for {d}, no M0 item")
        up(i['id'])
    for i in items:  # a file handed on: the first owner keeps it in owns, the later one names it in takesOver and depends on it
        for t in i.get('takesOver', []):
            if t['from'] not in ids or not any((t['path'] + '/').startswith(p.rstrip('/') + '/') for p in ids[t['from']]['owns']): red.append(f"{i['id']} takes over {t['path']}, which {t['from']} does not own")
            elif t['from'] not in anc.get(i['id'], set()): red.append(f"{i['id']} takes over {t['path']} from {t['from']}, which it does not depend on")
    ro = ix.get('ruledOut', {})
    for f, kind in KEYS:
        have = {}
        for i in items:
            for x in i.get(f, []): have.setdefault(str(x), []).append(i['id'])
        for x in have:
            if x not in u[kind]: red.append(f'{kind} {x} named by {have[x][0]} is not in the scope')
        for x, r in u[kind].items():
            if x not in have and not ro.get(f'{kind}:{x}'): red.append(f"{kind} {x} carried by no item and not ruled out: {str(r.get('clause') or r.get('what') or r.get('bar'))[:90]}")
            if x in have and ro.get(f'{kind}:{x}'): red.append(f'{kind} {x} both carried and ruled out')
    for k in ro:
        if ':' not in k or k.split(':', 1)[0] not in u or k.split(':', 1)[1] not in u[k.split(':', 1)[0]]: red.append(f'ruledOut names {k}, not in the scope')
    g = ix.get('firstGolden')
    if g not in ids: red.append('firstGolden names no item')
    else:
        for i in items:
            if i.get('movesOutput') and i['id'] != g and i['id'] not in anc.get(g, set()) and not i.get('declaredShift'):
                red.append(f"{i['id']} moves output but the first golden {g} does not wait for it, and no declaredShift says why")
    fp = [i['id'] for i in items if i.get('firstPicture')]
    if not fp: red.append('no item is marked firstPicture')
    if work is None: return red, anc
    w = {}
    for x in work:
        if x['id'] in w: red.append(f"{x['id']} written twice")
        w[x['id']] = x
        if x['id'] not in ids: red.append(f"{x['id']} is written but not in the index")
    maker = {n: x['id'] for x in work for n in x.get('creates', [])}
    seen = {}
    for x in work:
        for n in x.get('creates', []):
            if seen.setdefault(n, x['id']) != x['id']: red.append(f"export {n} created by {seen[n]} and {x['id']}")
            pkg, _, nm = n.partition(':')
            if nm in exports.get(pkg, []): red.append(f"{x['id']} creates {n}, which exists today (an extension goes in extends)")
    for i in items:
        x = w.get(i['id'])
        if x is None: red.append(f"{i['id']} has no written item"); continue
        a = i['id']
        for f in ('owns', 'restates', 'takesOver', 'dependsOn', 'waitsFor'):  # a copy in the item may not lag the index
            if f in x and x[f] != i.get(f, []): red.append(f'{a}: its copy of {f} differs from the index')
        for f in ('title', 'sections', 'builds', 'interfaces', 'tests', 'exitBars', 'checker'):
            if not x.get(f): red.append(f'{a} has no {f}')
        for s in x.get('sections', []):
            if not re.search(r'§(\d+\.\d+|II\.\d+|0\.\d)', s): red.append(f'{a} section without a number: {s[:70]}')
        for b in x.get('exitBars', []):
            t = b.get('bar', '')
            if not re.search(r'\d|byte-identical|identical|every|none|no ', re.sub(r'§[\w.]+|T-?[A-Z]*\d*-\d+|\bM\d\w*', '', t)): red.append(f'{a} bar without a number: {t[:80]}')
            if not re.match(r'(here|pr|nightly|milestone|timing-phase|after )', str(b.get('when', '')).lower()): red.append(f"{a} bar without a time to run: {t[:60]} ({b.get('when')})")
        got = ' '.join(str(b.get('id', '')) + ' ' + b.get('bar', '') for b in x.get('exitBars', [])) + ' ' + ' '.join(str(t.get('id', '')) + ' ' + t.get('what', '') for t in x.get('tests', []))
        for b in i.get('bars', []):
            if not re.search(r'(?<![\w-])' + re.escape(str(b)) + r'(?![\w]|-\d)', got): red.append(f'{a} carries bar {b} in the index but neither its tests nor its exit bars name it')
        for n in x.get('extends', []):
            pkg, _, nm = n.partition(':')
            if nm in exports.get(pkg, []): continue
            m = maker.get(n)
            if m is None: red.append(f'{a} rests on {n}, which does not exist and no item creates')
            elif m != a and m not in anc.get(a, set()): red.append(f'{a} rests on {n}, made by {m}, which it does not depend on')
        body = ' '.join([x.get('title', ''), x.get('builds', '')] + list(map(str, x.get('creates', []))))
        for rx, ms in LATER.items():
            m = re.search(rx, body, re.I if rx.islower() else 0)
            if m and not any(re.search(rx, k, re.I) for k in x.get('scopeNotes', {})): red.append(f'{a} names "{m.group(0)}" ({ms}) without a scopeNote')
        if re.search(r'\bTODO\b|\bTBD\b|see the design', json.dumps(x)): red.append(f'{a} holds a TODO, a TBD or a "see the design"')
    return red, anc

def figures(ix, anc):
    items = ix['items']; ids = {i['id']: i for i in items}; memo = {}
    def ch(a):
        if a not in memo:
            best = max((ch(d) for d in ids[a].get('dependsOn', []) if d in ids), key=lambda t: t[0], default=(0, []))
            memo[a] = (best[0] + float(ids[a]['hours']), best[1] + [a])
        return memo[a]
    W = {}
    for i in items: W.setdefault(i['wave'], []).append(i)
    L = max((ch(i['id']) for i in items), key=lambda t: t[0])
    print(f"{len(items)} items, {sum(float(i['hours']) for i in items):g} hours, {len(W)} waves")
    for k in sorted(W): print(f"  wave {k}: {len(W[k])} items, {sum(float(i['hours']) for i in W[k]):g} h, longest {max(float(i['hours']) for i in W[k]):g} h")
    print(f"longest chain {L[0]:g} h: {' > '.join(L[1])}")
    for f in [i['id'] for i in items if i.get('firstPicture')]: print(f"first picture {f}: {ch(f)[0]:g} h chain, {len(anc[f])} items before it, wave {ids[f]['wave']}")
    g = ix.get('firstGolden')
    if g in ids: print(f'first golden {g}: {ch(g)[0]:g} h chain, {len(anc[g])} items before it, wave {ids[g]["wave"]}')
    print('waiting on M0 or a crossing:', sum(1 for i in items if i.get('waitsFor')))

def selftest():
    u = dict(clause={'1': {}, '2': {}}, handdown={}, compounding={}, gap={}, share={}, bar={'T1-1': {}})
    mk = lambda n, wv, **k: dict(dict(id=f'M1-a-0{n}', title='t', package='@plat/a', owns=[f'plat/a/{n}/'], hours=2, wave=wv, dependsOn=[]), **k)
    ix = dict(items=[mk(1, 1, clauses=[1], bars=['T1-1']), mk(2, 2, clauses=[2], dependsOn=['M1-a-01'], firstPicture=True), mk(3, 3, dependsOn=['M1-a-02'])], firstGolden='M1-a-03', ruledOut={})
    wk = [dict(id=f'M1-a-0{n}', title='t', sections=['§4.2 S3'], builds='b', interfaces=['x'], tests=[dict(id='T1-1', what='t')], exitBars=[dict(bar='0 misses', when='here')], checker='c', extends=[], creates=[]) for n in (1, 2, 3)]
    ex = {'@plat/a': ['Old']}
    old = {'plat/packages/site/package.json', 'plat/packages/site/src/', 'plat/packages/site/src/water/', 'plat/packages/site/test/a.test.ts'}
    assert check(ix, wk, u, ex, {'M0-a-01'}, old.__contains__)[0] == [], check(ix, wk, u, ex, set(), old.__contains__)[0]
    P = [('owned by', lambda i, w: i['items'][1].update(owns=['plat/a/1/'])), ('lies under', lambda i, w: i['items'][1].update(owns=['plat/a/1/x.ts'])),
         ('no M1 item', lambda i, w: i['items'][1].update(dependsOn=['M1-z-09'])), ('cycle', lambda i, w: i['items'][0].update(dependsOn=['M1-a-03'])),
         ('no later than', lambda i, w: i['items'][1].update(wave=1)), ('no M0 item', lambda i, w: i['items'][1].update(waitsFor=['M0-q-99'])),
         ('carried by no item', lambda i, w: i['items'][1].update(clauses=[])), ('not in the scope', lambda i, w: i['items'][1].update(clauses=[2, 77])),
         ('moves output', lambda i, w: (i['items'].append(mk(4, 1, movesOutput=True)), w.append(dict(w[0], id='M1-a-04')))),
         ('no written item', lambda i, w: w.pop()), ('without a number', lambda i, w: w[0].update(exitBars=[dict(bar='works well', when='here')])),
         ('no item creates', lambda i, w: w[0].update(extends=['@plat/a:Nope'])), ('does not depend on', lambda i, w: (w[2].update(creates=['@plat/a:N']), w[0].update(extends=['@plat/a:N']))),
         ('exists today', lambda i, w: w[0].update(creates=['@plat/a:Old'])), ('without a scopeNote', lambda i, w: w[0].update(builds='the undo stack')),
         ('does not own', lambda i, w: i['items'][1].update(takesOver=[{'path': 'plat/zz', 'from': 'M1-a-01'}])),
         ('differs from the index', lambda i, w: w[1].update(dependsOn=[])),
         ('may own a path under', lambda i, w: i['items'][1].update(owns=['plat/packages/site/src/water/x.ts'])),
         ('is not in the tree and no item makes it', lambda i, w: i['items'][1].update(owns=['plat/packages/site/src/warter/x.ts'])),
         ('names the folder', lambda i, w: w[0].update(builds='reads site/src/warter/ and site/src/water/')),
         ('restates', lambda i, w: i['items'][1].update(restates=['plat/packages/site/test/b.test.ts'])),
         ('neither its tests', lambda i, w: w[0].update(tests=[dict(id='u', what='v')])), ('section without', lambda i, w: w[0].update(sections=['§4']))]
    for want, f in P:
        i, w = copy.deepcopy(ix), copy.deepcopy(wk); f(i, w)
        r = check(i, w, u, ex, {'M0-a-01'}, old.__contains__)[0]
        assert any(want in x for x in r), (want, r)
    print(f'self-test: {len(P)} planted faults, each caught')

if __name__ == '__main__':
    if '--self-test' in sys.argv: selftest(); sys.exit(0)
    ix = load('M1-index.json')
    work = None
    if '--full' in sys.argv: work = [x for p in sorted(glob.glob(F + '/work/*.json')) for x in json.load(open(p))['items']]
    m0 = {i['id'] for i in json.load(open(R + '/plat/docs/build/M0-work.json'))['items']}
    red, anc = check(ix, work, universe(), load('exports.json'), m0)
    if '--group' not in sys.argv and not any('cycle' in r or 'no M1 item' in r for r in red): figures(ix, anc)
    if '--group' in sys.argv:  # one group's seat: only what names its items, and no "not written" of the others
        g = sys.argv[sys.argv.index('--group') + 1]
        assert g in ix['groups'], g
        mine = {i['id'] for i in ix['items'] if i['group'] == g}
        red = [r for r in red if mine & set(re.findall(r'M1-[a-z]+-\d\d[a-z]?', r))]
    for r in red: print('RED', r)
    print(f'{len(red)} red'); sys.exit(1 if red else 0)
