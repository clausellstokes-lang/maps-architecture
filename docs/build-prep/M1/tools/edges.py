#!/usr/bin/env python3
"""The missing edges: an item whose text or tests read a table data file, a file or a folder that another item writes, without
coming after that item. Usage: edges.py [plan folder] [--all]; default folder: the plan this file stands in. Exit 1 when a find is
left. A reading is seen by the path or name of the file, and for the table rows also by the words of WORDS.
A find is left out when the same line of text names the other item's id (its writer knew the order: "after M1-cnt-06"), or when
JUDGED holds it under the reason why no edge is needed. So a new find has three ways out: an edge in M1-index.json (then
sync_index.py), the words "after <id>" at the test, or a line in JUDGED. --all prints the finds left out too.
Three writers are never asked for: M1-refit-01 writes last by design, M1-tab-03 gives M0's tables a new form and moves no cell, and
M1-con-06 makes the data files empty. Names of functions and types are not read here: validate.py holds every name in `extends` to
an item that comes first."""
import json, os, re, sys
arg = [a for a in sys.argv[1:] if not a.startswith('--')]
F = arg[0] if arg else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DATA = 'plat/packages/tables/data/'; NEVER = {'M1-refit-01', 'M1-tab-03', 'M1-con-06'}
# the words by which a text speaks of the rows of a data file without naming the file; a writer that comes later is left out here
WORDS = {
    'roster/families.json': r'template rows?|setbackM|DesignationTemplate', 'heights.json': r'heights (?:row|table)|towerCm', 'roster/crafts.json': r'craft rows?',
    'roster/government.json': r'[Gg]overnment (?:rows?|table|seats)', 'roster/religions.json': r'religion rows?|default religion',
    'roster/households.json': r'band shares|household bands?|households\.(?:max|min|mean)|roster\.households', 'roster/settings.json': r'roster[ .-]settings|workforceShare|plotShare|yearsPerStage',
    'roster/supply.json': r'supply (?:rows?|edges?)|outside class', 'roster/siting.json': r'(?<!culture )siting rows?', 'districtKinds.json': r'relation rows?|kind rows?|roster\.districtKinds',
    'era.json': r'\bera (?:rows?|table)', 'materials.json': r'materials? (?:rows?|table)|roof material', 'climate.json': r'climate (?:rows?|table)|arid row',
    'greenery.json': r'greenery (?:rows?|table)', 'naming/grammar.json': r'grammar (?:rows?|slices?)|naming rules?', 'naming/places.json': r'\bcorpora|word lists',
    'naming/ways.json': r'\bcorpora|word lists', 'naming/features.json': r'\bcorpora|word lists', 'packs/': r'default pack|shipped packs?\b',
    'culture/': r'culture (?:tables?|rows?)|cultureCells|exterior profile|culture\.(?:siting|core|layout|ways|exterior)',
    'settings/': r'base[ .]settings|hood\.constants|plinthCm|skirtMaxCm|zoomOutMargin|lastResort\.', 'app/': r'(?:message|toolkit|keymap) rows?',
    'presets/': r'preset (?:files?|matrix|rows?)|PresetMatrix|(?:heading|crossing)\.(?:ringed|american)', 'centre.json': r'centre table|minGapToWall|nucleus score',
    'towers.json': r'plaza row|gatePlaza\.|gatehouse\.<', 'market.json': r'portRef|portDemand', 'harbour.json': r'detourGuard', 'allocation.json': r'allocation (?:rows?|table)',
    'walls.json': r'bermM|intervallum|laneShare', 'ladder.json': r'warpBand|frameSide', 'workLimits.json': r'M1_WORK_COUNTERS|sharedLimit|counter rows?',
    'terrain.json': r'\brelief\.\w|outline\.(?:arm|shape|detail|template)|coast\.[a-z]|island\.[a-z]|river\.[a-z]+[A-Z]|crossing\.searchBandM',
    'dossier/kinds.json': r'dossier\.(?:kinds|derivation)', 'dossier/vocabulary.json': r'dossier\.(?:vocabulary|circumstances)'}
# reason: the finds it answers, each as "reader file writer"
JUDGED = {
    'row files of one batch: a test that joins two of them is timed after both': [
        'M1-cnt-02 roster/families.json M1-cnt-01', 'M1-cnt-02 roster/supply.json M1-cnt-12', 'M1-cnt-08 naming/features.json M1-cnt-13',
        'M1-cnt-08 naming/ways.json M1-cnt-09', 'M1-cnt-09 naming/features.json M1-cnt-13', 'M1-cnt-09 naming/grammar.json M1-cnt-07',
        'M1-cnt-09 naming/places.json M1-cnt-08', 'M1-cnt-13 naming/places.json M1-cnt-08', 'M1-cnt-13 naming/ways.json M1-cnt-09'],
    'the test that reads that row is timed after its item': [
        'M1-site-05 climate.json M1-cnt-06', 'M1-tab-01 roster/government.json M1-cnt-03', 'M1-cnt-10 terrain.json M1-site-04'],
    'it reads a cell that is there at M0': [
        'M1-cnt-04 ladder.json M1-blu-01', 'M1-gold-02 regimes.json M1-tab-04', 'M1-net-01 terrain.json M1-site-04', 'M1-sit-03 walls.json M1-wall-01'],
    'the caller hands the value in': [
        'M1-plot-06 districtKinds.json M1-cnt-05', 'M1-rec-01 packs/ M1-cnt-09', 'M1-ren-11 settings/ M1-cnt-10', 'M1-ren-13 settings/ M1-cnt-10',
        'M1-sit-05 walls.json M1-wall-01'],
    'its tests bring their own rows; the file is there, empty, from M1-con-06': [
        'M1-dist-05 districtKinds.json M1-cnt-05', 'M1-pack-01 naming/features.json M1-cnt-13', 'M1-pack-01 naming/places.json M1-cnt-08',
        'M1-pack-01 naming/ways.json M1-cnt-09', 'M1-plot-08 roster/families.json M1-cnt-01', 'M1-ren-02 styles/ink.city.json M1-ink-01',
        'M1-ren-02 styles/ink.district.json M1-ink-02', 'M1-rig-10 climate.json M1-cnt-06'],
    'it reads the rows through another item, which comes first or is handed in': [
        'M1-app-02 app/ M1-cnt-11', 'M1-app-05 app/ M1-cnt-11', 'M1-app-08 app/ M1-cnt-11', 'M1-app-09 app/ M1-cnt-11', 'M1-host-03 packs/ M1-cnt-09'],
    'it only says where a thing stands': [
        'M1-cnt-09 culture/ M1-cnt-10', 'M1-cnt-10 roster/families.json M1-cnt-01', 'M1-cnt-12 roster/settings.json M1-cnt-04',
        'M1-ink-01 styles/ink.district.json M1-ink-02', 'M1-site-04 settings/ M1-cnt-10', 'M1-tab-02 naming/grammar.json M1-cnt-07',
        'M1-rig-06 goldens/parity/ M1-par-01', 'M1-kern-00 src/index.ts M1-scaf-01'],
    'it makes the type of such a row and reads none': [
        'M1-con-02 districtKinds.json M1-cnt-05', 'M1-con-07 naming/grammar.json M1-cnt-07', 'M1-con-09 roster/families.json M1-cnt-01', 'M1-reg-02 dossier/kinds.json M1-port-04'],
    'the words mean something else there': [
        'M1-cnt-05 walls.json M1-wall-01', 'M1-doc-05 allocation.json M1-dist-03', 'M1-plot-05 roster/households.json M1-cnt-04', 'M1-plot-12 allocation.json M1-dist-03'],
    'it makes or changes the file before that item does': [
        'M1-con-06 roster/families.json M1-cnt-01', 'M1-tab-03 ladder.json M1-blu-01', 'M1-tab-04 regimes.json M1-net-04', 'M1-wl-00 workLimits.fit.json M1-wl-01',
        'M1-scaf-01 bench/test/tiers/manifest.test.ts M1-tier-01'],
    "it uses M0's file as it stands, or follows its method": [
        'M1-kern-00 kernel/test/tx/ M1-kern-02', 'M1-kern-00 kernel/test/tx/support.ts M1-kern-02', 'M1-kern-00 plat/packages/kernel/test/tx/ M1-kern-02',
        'M1-scaf-05 tools/landed/snapshot.mjs M1-scaf-04', 'M1-wl-02 plat/bench/src/worklimits/fit.ts M1-wl-03'],
    'the shape is written out in both items; nothing is imported': ['M1-plot-04 src/plots/regions.ts M1-plot-03'],
    'the build skips a bundle while its entry file is missing': [
        'M1-scaf-01 api/src/cli/main.ts M1-cli-01', 'M1-scaf-01 api/src/cli/main.ts M1-host-09', 'M1-scaf-01 app/src/main.ts M1-app-01', 'M1-scaf-01 app/src/main.ts M1-app-10'],
}
WHY = {k: why for why, ks in JUDGED.items() for k in ks}
ix = json.load(open(f'{F}/M1-index.json')); I = {i['id']: i for i in ix['items']}
W = {x['id']: x for g in sorted(os.listdir(f'{F}/work')) if g.endswith('.json') for x in json.load(open(f'{F}/work/{g}'))['items']}
UP = {}
def up(a):
    if a not in UP: UP[a] = set(I[a]['dependsOn']).union(*(up(d) for d in I[a]['dependsOn']))
    return UP[a]
def lines(v, p):
    if isinstance(v, str): yield p, v
    for k, x in enumerate(v) if isinstance(v, list) else v.items() if isinstance(v, dict) else (): yield from lines(x, f'{p}.{k}')
holds = [(p, a) for a, i in I.items() if a != 'M1-refit-01' for p in i['owns'] + [t['path'] for t in i.get('takesOver') or []]]
files = {}
for p, a in holds:
    if p.startswith(DATA) and a not in NEVER: files.setdefault(p[len(DATA):], set()).add(a)
bases = [f.split('/')[-1] for f in {p[len(DATA):] for p, a in holds if p.startswith(DATA)}]
def shape(f):  # a base name that two files share counts only with its folder
    d, b = os.path.split(f); lead = re.escape(d + '/') if d else ''
    if b and bases.count(b) == 1: lead = f'(?:{lead})?'
    return re.compile(r'(?<![\w./-])(?:(?:plat/packages/)?tables/)?data/' + re.escape(f) if not b else
                      r'(?<![\w./-])(?:(?:(?:plat/packages/)?tables/)?data/)?' + lead + re.escape(b) + r'(?!\w)')
found = {}
for a, x in W.items():
    pk = [p.strip().replace('@plat/', '') for p in (I[a]['package'] or '').split(',')]
    roots = ['', 'plat/', 'plat/packages/'] + [f'plat/{q}{p}/' for p in pk for q in ('packages/', '')]
    for f in ('title', 'builds', 'interfaces', 'tests', 'exitBars', 'checker', 'scopeNotes'):
        for p, s in lines(x.get(f), f):
            hits = [(d, files[d], m) for d in files for m in shape(d).finditer(s)]
            if not p.endswith('.file'):
                hits += [(d, {b for b in files.get(d, ()) if a not in up(b)}, m) for d, w in WORDS.items() for m in re.finditer(w, s)]
            for m in re.finditer(r'(?<![\w@/.-])(?:[\w.@-]+/)+[\w.*-]*', s):
                t = m[0].rstrip('.'); who = {b for q, b in holds for r in roots if r + t == q or q.endswith('/') and (r + t).startswith(q)}
                if who and not any((r + t).startswith(DATA) for r in roots) and not who & (up(a) | {a}): hits.append((t, who, m))
            for what, makers, m in hits:
                for b in makers - up(a) - {a}:
                    found.setdefault(f'{a} {what} {b}', []).append((b in s, p, s[max(0, m.start() - 110):m.end() + 90].replace('\n', ' ')))
left = 0
for k, at in sorted(found.items()):
    bare = [t for t in at if not t[0]]; why = WHY.get(k) if bare else 'the text names the item'
    if why and '--all' not in sys.argv: continue
    left += not why; (a, what, b), (_, p, s) = k.split(' '), (bare or at)[0]
    print(f'{a} (wave {I[a]["wave"]}) reads {what} of {b} (wave {I[b]["wave"]}){": " + why if why else ""}\n    {p}: ...{s}...')
dead = [k for k in WHY if not any(not t[0] for t in found.get(k, []))]
for k in dead: print('JUDGED holds a line that no text asks for any more:', k)
print(f'{left} edges to add or to judge, {len(dead)} dead lines in JUDGED; {len(found)} places where an item names a file of one that does not come first')
sys.exit(1 if left or dead else 0)
