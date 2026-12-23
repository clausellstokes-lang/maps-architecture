#!/usr/bin/env python3
"""The session's own additions to the index and the items (2026-12-22), applied once after apply_changes.py: the presets split off
M1-net-04, the plot outline the owner asked for (the managing seat: write on the recommended answers), H-095, the last hand-overs,
the summary files, and the counterparts of the seats' agreements."""
import json, os, sys
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
ix = json.load(open(F + 'M1-index.json'))
if ix.get('sessionAdditions'): sys.exit('already applied')
I = {i['id']: i for i in ix['items']}
W = {g: json.load(open(f'{F}work/{g}.json')) for g in ix['groups']}
X = {x['id']: x for g in W.values() for x in g['items']}
def agree(i, t): X[i].setdefault('agreed', []).append(t)
def bars(i, bar, when, id=None): X[i]['exitBars'].append({k: v for k, v in dict(bar=bar, when=when, id=id).items() if v})
base = dict(clauses=[], handdowns=[], compounding=[], gaps=[], shares=[], bars=[], waitsFor=[], firstPicture=False)
def add(after, item, work):
    ix['items'].insert(ix['items'].index(I[after]) + 1, item); I[item['id']] = item
    L = W[item['group']]['items']; L.insert(next(k for k, x in enumerate(L) if x['id'] == after) + 1, work); X[item['id']] = work
    work.update(id=item['id'], title=item['title'], dependsOn=item['dependsOn'], waitsFor=item['waitsFor'])
# 1 the presets
add('M1-net-03', dict(base, id='M1-net-09', title='The ringed and american presets: crossing matrices and headings', package='@plat/layout', group='layout', kind='build',
    owns=['plat/packages/layout/src/growthpresets/', 'plat/packages/layout/test/growthpresets/', 'plat/packages/testkit/test/layout/growthpresets/'], clauses=[115], handdowns=['H-015'],
    dependsOn=['M1-con-08', 'M1-tab-04'], hours=5, wave=3, movesOutput=True, visible='', note='Split off M1-net-04: the preset rows and headings as pure functions on fixtures; M1-net-04 wires them.'),
  dict(sections=['ARCHITECTURE.md §4.4 l.6750 (radiusHold and gridLock)', 'ARCHITECTURE.md §4.4 l.6765 (the crossing rule per preset)', 'ARCHITECTURE.md §4.4 l.6771 (the junction-degree bands)', 'ARCHITECTURE.md §4.4 l.6803 (the presets row and its fixture)', 'ARCHITECTURE.md §13.2 l.19098 (the ringed fixture)'],
    builds="Pure functions that S5 calls when the preset row asks; the organic path reads none of them. presetMatrix(preset, tables) answers the crossing matrix of the ringed or american row: which class may cross which, within the row's angle. ringHeading(p, centre, step) turns a ring street's heading to the tangent of the circle through p about the centre, by at most the row's turn per step, so its radius holds. gridHeading(heading, axis) snaps a heading to the nearest of the four axes of the preset's grid table; an exact tie takes the lower bearing. junctionBand(preset, tables) answers the 4-way share band. Centre and axis are the caller's: the main plaza's centroid, and the bearing of the first gate route. No draw, no write, no work counter: each call is constant time. A preset with no row is refused by name. Every number is a cell of the preset rows of M1-tab-04.",
    interfaces=["layout/src/growthpresets/index.ts: type GrowthPreset = 'ringed' | 'american'; presetMatrix(p: GrowthPreset, t: TableView): PresetMatrix; ringHeading(at: PointCm, centre: PointCm, headingCdeg: number, maxTurnCdeg: number): number; gridHeading(headingCdeg: number, axisCdeg: number): number; junctionBand(p: GrowthPreset, t: TableView): { low: number; high: number }", 'layout/src/growthpresets/types.ts: interface PresetMatrix { readonly preset: GrowthPreset; mayCross(street: WayClass, met: WayClass, angleCdeg: number): boolean }'],
    extends=['@plat/tables:TableView', '@plat/model:WayClass'], creates=['@plat/layout:GrowthPreset', '@plat/layout:PresetMatrix', '@plat/layout:presetMatrix', '@plat/layout:ringHeading', '@plat/layout:gridHeading', '@plat/layout:junctionBand'],
    tests=[dict(id='matrix', what='every class pair at 7 angles in both presets equals a hand-written table; organic is refused', file='plat/packages/layout/test/growthpresets/matrix.test.ts'),
           dict(id='ring', what='a walk of 200 steps from 50 starts: the radius stays within 10 % of its start and the walk closes', file='plat/packages/layout/test/growthpresets/heading.test.ts'),
           dict(id='grid', what='all 36 000 headings snap to one of 4 axes; a tie takes the lower; snapping twice changes nothing', file='plat/packages/layout/test/growthpresets/heading.test.ts')],
    exitBars=[dict(bar='radius drift at most 10 % on 50 of 50 ring walks', when='here'), dict(bar='0 headings off the 4 axes over 36 000', when='here')],
    defers=['the presets on whole towns -> M1-net-04 wires them', 'the suburb regime -> M2b'], choices=['M1-C-0045'], checker='Mutant: hold the heading instead of the radius; ring must fail. Mutant: swap street and met in the matrix; matrix must fail. Confirm that no file of growth/ imports this folder before M1-net-04.'))
x = X['M1-net-04']; I['M1-net-04']['dependsOn'].append('M1-net-09')
x['builds'] = x['builds'].replace("(4) Presets. crossingMatrix takes the ringed and american rows of the preset table; ringed proposals hold their radius, american headings snap to the grid. The organic path reads neither.", "(4) Presets. Where the preset row says ringed or american, legality asks presetMatrix and the proposals ask ringHeading or gridHeading, all built by M1-net-09. The organic path reads neither.")
assert 'M1-net-09' in x['builds']
x['extends'] += ['@plat/layout:presetMatrix', '@plat/layout:ringHeading', '@plat/layout:gridHeading', '@plat/layout:junctionBand']
# 2 the owner's plot outline
add('M1-app-09', dict(base, id='M1-app-11', title='The plot outline on hover and the plot-lines overlay', package='@plat/app', group='render', kind='build',
    owns=['plat/packages/app/src/plotlines/', 'plat/packages/app/test/plotlines/', 'plat/packages/testkit/test/app/plotlines/'], handdowns=['H-073'], dependsOn=['M1-app-09', 'M1-host-04'], hours=5, wave=5,
    movesOutput=False, visible='the plot under the pointer outlined, and a switch that draws every plot line over the map', note="The owner's idea of 2026-10-04 for M1's app shell, taken on the recommended answer (M1-C-0060). An overlay above the tiles; it moves no tile, no layout and no digest."),
  dict(sections=['ARCHITECTURE.md §8.5 l.15292 (plotsOnly, the view this overlay stands beside)', 'ARCHITECTURE.md §2.5 l.1136 (Plot, PlotBound)', 'V09 §5.1 l.3828 (the map region and the view bar)'],
    builds="Two transient drawings on a canvas of their own above the map region, in the ink of the sheet's plot-line role, 1 px. (1) Hover: when a fine pointer rests on one plot for a frame, its outline is drawn; it goes when the pointer leaves the plot, the view moves or the pointer is not a hovering one. The plot is the one whose ring holds the point. (2) The switch 'plot lines' in the view bar, off at start and kept with the per-viewer view keys: while on, every plot boundary in the view box is drawn over the normal map, buildings kept. Rings come from the query kind plotRings of the read side, asked by view box, page by page, and kept until the view settles elsewhere; the hover tests against the rings already held and asks only when it holds none. The overlay follows a pan and a zoom with the same transform as the tiles. At the city band below 1 px per 1 m the switch is disabled with its reason, because the lines would fill the picture. Neither drawing is exported, saved or part of a digest. Keyboard: the switch is reached and toggled by keys; the hover has no keyboard form, the feature list gives the same plot.",
    interfaces=['app/src/plotlines/index.ts: plotLines(env: PlotLinesEnv): { part: ShellPart; hover(p: { x: number; y: number } | null): void; setOverlay(on: boolean): void }; interface PlotLinesEnv { rings(box: Box): Promise<readonly PlotRing[]>; transform(): { box: Box; pxPerM: number }; settled(f: () => void): () => void }', 'app/src/plotlines/find.ts: plotAt(rings: readonly PlotRing[], p: PointCm): PlotRing | null'],
    extends=['@plat/api:Query', '@plat/api:PlotRing', '@plat/model:Box', '@plat/model:PointCm', '@plat/app:mapPart', '@plat/app:ShellPart'], creates=['@plat/app:plotLines', '@plat/app:PlotLinesEnv', '@plat/app:plotAt'],
    tests=[dict(id='find', what='2 000 random points on a drawn town: plotAt answers the plot whose ring holds the point, or none; a shared edge takes the lower address', file='plat/packages/app/test/plotlines/find.test.ts'),
           dict(id='still', what='the switch on and off, and 200 hovers: base tiles pixel-identical, model and placement digests unchanged, an export byte-identical', file='plat/packages/testkit/test/app/plotlines/still.browser.test.ts'),
           dict(id='follow', what='a pan and a zoom with the switch on: every line within 1 px of the plot edge under it; the hover outline gone during the move', file='plat/packages/testkit/test/app/plotlines/follow.browser.test.ts'),
           dict(id='keys-axe', what='the switch by keys alone; axe-core 0 serious or critical', file='plat/packages/testkit/test/app/plotlines/still.browser.test.ts')],
    exitBars=[dict(bar='0 changed tile pixels and 0 changed digests over 200 hovers and 20 switches', when='here'), dict(bar='the outline stands within 1 frame of the answer on 100 % of 50 hovers', when='here'), dict(bar='a picture with the switch on and one with a hovered plot filed under plat/docs/build/pictures/M1-app-11/ for 3 fixed seeds', when='here')],
    defers=['plotsOnly, the view that hides the buildings -> M2b', 'selection of a plot -> M2a'], choices=['M1-C-0060'], checker='Open both pictures. Mutant: draw the overlay into the tiles; still must fail. Mutant: take the nearest plot instead of the one that holds the point; find must fail.'))
I['M1-app-10']['dependsOn'].append('M1-app-11'); ix['ruledOut'].pop('handdown:H-073')
t = "Query gains the kind plotRings { box: Box; page?: number } with the answer PlotRing { id: Id; ring: readonly PointCm[] }[] and more, in address order, 65 536 bytes a page (reader: M1-app-11). It reads TownView's plots and writes nothing."
agree('M1-con-11', t); agree('M1-host-04', t); X['M1-con-11']['creates'].append('@plat/api:PlotRing')
I['M1-app-11']['dependsOn'].append('M1-con-11')
# 3 H-095
for i, w in (('M1-dist-01', "a fast ring edge of 8, 12 and 18 km and an overlay edge of 12 and 32 km through the perimeter's sum check: pieces counted against NEAR_PIECES 4 096, 0 refusals for work at 12 km; if one refuses, the ring edge is split before the check (H-095)"),
             ('M1-town-03', "the first METROPOLIS frames (8 km a side; 11.3 km at aspect 2): the pieces of the perimeter's sum check reported per town, 0 refusals for work and 0 edges sent to the next rung for their length on 12 seeds (H-095)")):
    I[i]['handdowns'].append('H-095')
    X[i]['tests'].append(dict(id='long-edge', what=w, file=('plat/packages/layout/test/districts/long-edge.test.ts' if i == 'M1-dist-01' else 'plat/packages/testkit/test/town/assembly-rungs/long-edge.test.ts')))
    bars(i, '0 work refusals of the perimeter sum check on a ' + ('12 km straight edge' if i == 'M1-dist-01' else 'METROPOLIS frame, 12 seeds'), 'here')
# 4 hand-overs
S = 'plat/packages/api/src/town/strict.ts'
I['M1-town-04']['owns'].remove(S); I['M1-town-01']['owns'].append(S); I['M1-town-04'].setdefault('takesOver', []).append({'path': S, 'from': 'M1-town-01'})
agree('M1-town-01', 'This item writes strict.ts with STRICT_TOWN = false and run.ts passes the table through it; M1-town-04 takes the file over.')
T = 'plat/packages/testkit/test/parity/metrics.test.ts'
I['M1-rig-01'].setdefault('takesOver', []).append({'path': T, 'from': 'M1-rig-05'})
X['M1-rig-01']['agreed'] = ['This item takes over test/parity/metrics.test.ts from M1-rig-05 (landed before it) and moves it into its own folder test/metrics/, where it restates the list of METRICS it replaces.']
agree('M1-wl-00', 'This item creates plat/packages/tables/data/workLimits.fit.json with an empty rows list; M1-wl-01 takes it over.')
agree('M1-dist-01', 'When M1-town-04 closes the table, the fallback to the s6.json rows is deleted in a fix round on this item.')
agree('M1-town-01', 'Passes Recipe.salts to the runner as RunOptions.salts (M1-lay-02).')
for i in ('M1-app-02', 'M1-app-08'): agree(i, 'Takes the PlatApi and the report action as parameters of the shell context; src/main.ts of the app (M1-app-10) calls createPublicApi.')
for i in ('M1-cnt-04',): agree(i, 'The plotShare cells stand in roster/settings.json, row stages; the refit of M1-fit-01 is a fix round on this item.')
for i in ix['items']:
    if i['kind'] in ('bars', 'timing', 'hardening'):
        i['owns'].append(f"plat/docs/build/summaries/{i['id']}.json")
ix['sessionAdditions'] = '2026-12-22'
n = {i['id']: i for i in ix['items']}; ch = True
while ch:
    ch = False
    for i in ix['items']:
        w = max([n[d]['wave'] + 1 for d in i['dependsOn']] + [i['wave']])
        if w != i['wave']: print('wave', i['id'], i['wave'], w); i['wave'] = w; ch = True
for x in X.values():
    for f in ('dependsOn', 'waitsFor'): x[f] = n[x['id']][f]
json.dump(ix, open(F + 'M1-index.json', 'w'), indent=1, ensure_ascii=False)
for g in W: json.dump(W[g], open(f'{F}work/{g}.json', 'w'), indent=1, ensure_ascii=False)
