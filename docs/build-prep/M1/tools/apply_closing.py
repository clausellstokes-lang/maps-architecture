#!/usr/bin/env python3
"""The closing check's blockers CL-01 to CL-03 and its notes, folded once (2026-12-22)."""
import json, glob, os, sys
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
ix = json.load(open(F + 'M1-index.json'))
if ix.get('closingFixes'): sys.exit('already folded')
I = {i['id']: i for i in ix['items']}
W = {g: json.load(open(f'{F}work/{g}.json')) for g in ix['groups']}
X = {x['id']: x for g in W.values() for x in g['items']}
def rep(a, old, new, f='builds'):
    assert X[a][f].count(old) == 1, (a, old, X[a][f].count(old)); X[a][f] = X[a][f].replace(old, new)
def own(a, *ps): I[a]['owns'] += [p for p in ps if p not in I[a]['owns']]
def drop(a, *ps):
    for p in ps: I[a]['owns'].remove(p)
def take(a, b, *ps): I[a].setdefault('takesOver', []); I[a]['takesOver'] += [{'path': p, 'from': b} for p in ps]
def restate(a, *ps): I[a].setdefault('restates', []); I[a]['restates'] += [p for p in ps if p not in I[a]['restates']]
def test(a, id, what, file): X[a]['tests'].append(dict(id=id, what=what, file=file))
P = 'plat/packages/'
S1, S2, S3, S4 = 'M1-scaf-01', 'M1-scaf-02', 'M1-scaf-03', 'M1-scaf-04'
# CL-01: the scaffold lands green inside its files
drop(S3, 'plat/tools/notices/dev-exceptions.json')
k = X[S3]['builds'].index(' (5) tools/notices/dev-exceptions.json'); X[S3]['builds'] = X[S3]['builds'][:k]
X[S3]['tests'] = [t for t in X[S3]['tests'] if t['id'] != 'dev-exception']
drop(S2, 'plat/tools/lint/fixtures/dependency-direction/')
own(S1, 'plat/tools/notices/dev-exceptions.json', 'plat/tools/notices/closure.mjs', 'plat/tools/lint/fixtures/dependency-direction/', 'plat/tools/lint/rules.test.mjs', P + 'kernel/API.md', P + 'kernel/test/num/api-surface.test.ts')
restate(S1, 'plat/tools/notices/notices.test.mjs', 'plat/tools/notices/shipped.test.mjs')
take(S2, S1, 'plat/tools/lint/fixtures/dependency-direction/', 'plat/tools/lint/rules.test.mjs')
I[S2]['restates'].remove('plat/tools/lint/rules.test.mjs')
rep(S1, "Household, RelationRule and RaisedWayRecord, whose alias leaves types/staged.ts here.", "Household and RelationRule. RaisedWayRecord keeps its M0 alias in types/staged.ts: M1-con-02 replaces it there.")
rep(S1, 'an index.ts that holds one comment line and `export {}`', 'an index.ts that holds one comment line and `export {}` (the five empty record files of the model say `export type {};`, because an M0 test refuses the other form there)')
X[S1]['builds'] += " (12) What the new packages turn red in the M0 tree is restated here. tools/notices/dev-exceptions.json gains axe-core (a dev tool, MPL-2.0) and tools/notices/closure.mjs lists the nine new packages as shipped or not. The two lint fixtures that plant render as an unknown package, and the lines of rules.test.mjs that name it, plant a package name that stays unknown. kernel/API.md gains one line of Appendix B for each new kernel folder (overlay, poisson, pool), with 0 values and 0 types, and api-surface.test.ts imports the three folders. (13) That test's excuse list becomes a folder: it reads every kernel/test/num/after-appendix-b/<item id>.json ({ <folder>: { values, types } }) and excuses exactly those names, so that each kernel item of waves 1 and 2 adds one file of its own and no two sessions edit one list; a name excused twice or already in Appendix B fails."
X[S1]['exitBars'] = [dict(b, bar=b['bar'].split('; types/staged.ts loses')[0]) for b in X[S1]['exitBars']]
drop(S1, P + 'model/src/types/staged.ts'); I['M1-con-01']['takesOver'] = [t for t in I['M1-con-01']['takesOver'] if not t['path'].endswith('types/staged.ts')]
own('M1-con-02', P + 'model/src/types/staged.ts'); restate('M1-con-02', P + 'model/test/types/types.test.ts')
rep('M1-con-02', 'RaisedWayRecord takes the place of the forward name in forward/con-02.ts', 'RaisedWayRecord is declared in records/buildings.ts, and types/staged.ts re-exports that one binding in place of its M0 alias, so records/network.ts keeps its import and the barrel holds one name')
X['M1-con-02']['creates'] = X['M1-con-02']['creates']
test(S1, 'excuse files', 'two files that excuse different names pass; one name in two files, a name of Appendix B and an unknown folder each fail', P + 'kernel/test/num/api-surface.test.ts')
# CL-02: the kernel's two shared lists
PASS = ['M1-kern-01', 'M1-kern-02', 'M1-kern-03', 'M1-kern-04', 'M1-kern-05', 'M1-pool-01', 'M1-pool-02']
A = lambda a: f'{P}kernel/test/num/after-appendix-b/{a}.json'
for a in PASS:
    own(a, A(a)); X[a]['builds'] += f" The names this item adds to the kernel's exports stand in its own file kernel/test/num/after-appendix-b/{a}.json until M1-kern-07 writes them into API.md."
K7 = 'M1-kern-07'; I[K7]['owns'].remove(P + 'kernel/API.md'); own(K7, P + 'kernel/test/num/after-appendix-b/README.md')
if 'M1-pool-01' not in I[K7]['dependsOn']: I[K7]['dependsOn'].append('M1-pool-01')
I[K7]['dependsOn'].append(S1)
take(K7, S1, P + 'kernel/API.md', P + 'kernel/test/num/api-surface.test.ts')
for a in PASS: take(K7, a, A(a))
rep(K7, "The excuse list of the surface test stays empty, so", "The seven excuse files under kernel/test/num/after-appendix-b/ are deleted in the same landing, and a README.md there says what the folder is for; from then on")
rep(K7, "Writes one file, the kernel's public reference,", "Writes the kernel's public reference, API.md,")
own(S4, P + 'kernel/test/facade/'); drop('M1-pool-02', P + 'kernel/test/facade/'); take('M1-pool-02', S4, P + 'kernel/test/facade/')
I['M1-pool-02']['dependsOn'] = list(dict.fromkeys(I['M1-pool-02']['dependsOn'] + [S4]))
Z = lambda a: f'{P}kernel/test/facade-built/{a}.json'
for a, w in (('M1-kern-03', 'the loop route'), ('M1-kern-04', "claimSubFace's score form")):
    own(a, Z(a)); take('M1-pool-02', a, Z(a)); I[a]['dependsOn'] = list(dict.fromkeys(I[a]['dependsOn'] + [S4]))
    X[a]['builds'] += f" {w[0].upper() + w[1:]} leaves the refused sites here while its row still stands in STUB_TABLE: this item names the row in kernel/test/facade-built/{a}.json, and M1-pool-02 strikes the row and the file."
rep('M1-pool-02', 'the loop route are struck, because they are built;', 'the loop route are struck, because they are built, with the two files of kernel/test/facade-built/;')
X[S4]['builds'] += " (2) One pinned list of the kernel is opened for sessions that work side by side: test/facade/stubs.test.ts reads every kernel/test/facade-built/<item id>.json, a list of STUB_TABLE rows already built, and holds the refused sites equal to the table less those rows; a file that names no row of the table fails. (3) A pin nobody foresaw: landed takes --restated <test file> for an M0 test that no M1 item owns and no restates list names. It records the path with the text the check file must hold (the old assertion, the new one, the clause) and refuses a path an M1 item owns. (4) The plan file lands whole, as merged by its own script; the tools read the nine fields named here and ignore the rest."
test(S4, 'built rows', 'a row named in one file leaves the equality; the site left standing, an unknown row and a row named twice each fail', P + 'kernel/test/facade/stubs.test.ts')
test(S4, 'restated', '--restated on an M0 test nobody owns is recorded; on an owned path, on a source file and on a path that did not change it is refused', 'plat/tools/landed/landed.test.mjs')
rep(S4, 'plat/docs/build/M1-work.json is made from the plan index by a small script that keeps, per item, id, title, wave, hours, owns, takesOver, dependsOn, waitsFor and restates.', 'plat/docs/build/M1-work.json is the plan as handed over; the tools read, per item, id, title, wave, hours, owns, takesOver, dependsOn, waitsFor and restates.')
X[S4]['interfaces'] = [s for s in X[S4]['interfaces'] if 'm1-work.mjs' not in s]
I[S4]['hours'] = 5
# CL-03
restate(S3, 'plat/tools/lint/licences.test.mjs', 'plat/tools/vendor/verify.test.mjs')
X[S3]['builds'] += " (5) Two M0 tests pin the closure at five libraries and three patches: tools/lint/licences.test.mjs and tools/vendor/verify.test.mjs are restated with seven libraries and the patches as they then stand."
# the notes
restate('M1-site-04', P + 'layout/test/backbone/'); restate('M1-kern-04', P + 'kernel/test/warp/fixtures.test.ts')
g = X['M1-gold-01']; g['interfaces'] = [s.replace('; pngStorePath(hash: Hash128): string', '') for s in g['interfaces']]
I['M1-thr-01']['movesOutput'] = True
for b in X['M1-ink-01']['exitBars']:
    if 'chroma 34' in b['bar']: b['when'] = 'after M1-ren-02'
for a in ('M1-det-01', 'M1-det-02'): X[a]['builds'] += ' The nightly counts of these tests come from tierSize.'
ix['closingFixes'] = 'CL-01 to CL-03, 2026-12-22'
ch = True
while ch:
    ch = False
    for i in ix['items']:
        w = max([I[d]['wave'] + 1 for d in i['dependsOn']] + [i['wave']])
        if w != i['wave']: print('wave', i['id'], i['wave'], w); i['wave'] = w; ch = True
for x in X.values():
    for f in ('dependsOn', 'waitsFor'): x[f] = I[x['id']][f]
json.dump(ix, open(F + 'M1-index.json', 'w'), indent=1, ensure_ascii=False)
for g in W: json.dump(W[g], open(f'{F}work/{g}.json', 'w'), indent=1, ensure_ascii=False)
