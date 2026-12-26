R='/home/user/maps-architecture/plat/packages/layout/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('test/pipeline/base/run.test.ts',[
('''      ['bridge:18', 'way:6', 'primary'],
      ['bridge:19', 'way:0', 'through'],''','''      ['bridge:18', 'way:12', 'primary'],
      ['bridge:19', 'way:4', 'through'],'''),
('''toEqual(['bridge:19/end:1']);
    expect(s6.report.seedsDropped.filter((d) => d.startsWith('bridge:'))).toEqual(['bridge:18/end:0', 'bridge:18/end:1', 'bridge:19/end:0']);''',
'''toEqual(['bridge:19/end:0']);
    expect(s6.report.seedsDropped.filter((d) => d.startsWith('bridge:'))).toEqual(['bridge:18/end:0', 'bridge:18/end:1', 'bridge:19/end:1']);'''),
('''  it('river at seed 11: S4 builds bridge:17 on a through way, both deck ends reach S6 as bridgeheads and one grows its ward; withholding S4’s bridges moves S6 and only S6', { timeout: 900_000 }, () => {
    // both runs leave S8 out: nothing of it is read here
    const runOn = (withBridges: boolean)''','''  it('river at seed 11: S4 builds bridge:16 on a through way outside the last wall, both deck ends reach S6 as bridgeheads and stand among those left out; where one grows a ward, withholding S4’s bridges moves S6 and only S6', { timeout: 900_000 }, () => {
    // every run leaves S8 out: nothing of it is read here
    const runOn = (withBridges: boolean, bp: BaseBlueprint = RIVER, seed = 11)'''),
('''      return run(registry, { ...RIVER, seed: 11 } as never, { kind: 'all' }, { arenas: () => [baseArena(RIVER)] });
    };''','''      return run(registry, { ...bp, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    };'''),
('''toEqual([['bridge:17', 'way:1']]);
    expect((r.model.data.get('ways') as Way[]).find((w) => w.id === 'way:1')?.class).toBe('through');
    // both deck ends of the built bridge reach S6: one grows its ward, the other stands in the report's list (C-0565)''','''toEqual([['bridge:16', 'way:5']]);
    expect((r.model.data.get('ways') as Way[]).find((w) => w.id === 'way:5')?.class).toBe('through');
    // both deck ends of the built bridge reach S6: they stand outside the last wall, where the last stage is a ribbon and no
    // seed of the law's is set, so both are in the report's list (M0-e-04 S8)'''),
('''    expect([heads(s6), left(s6)]).toEqual([['bridge:17/end:0'], ['bridge:17/end:1']]);''','''    expect([heads(s6), left(s6)]).toEqual([[], ['bridge:16/end:0', 'bridge:16/end:1']]);'''),
('''    // the ward's seed goes to the remainder: the law's number of seeds, with the bridge or without
    expect(s6w.report.seeds).toBe(s6.report.seeds);
    expect(canonicalText(w.model.data.get('districts'))).not.toBe(canonicalText(r.model.data.get('districts')));
    expect(w.model.stageRoots.get('S6')).not.toEqual(r.model.stageRoots.get('S6'));''','''    // no deck end took a seed: the town is the same with the bridge or without
    expect(canonicalText(w.model.data.get('districts'))).toBe(canonicalText(r.model.data.get('districts')));
    // where one grows its ward (the case above) the seed goes to the remainder: the law's number of seeds, another town
    const south: BaseBlueprint = { ...RIVER_BLUEPRINT, site: { ...RIVER_BLUEPRINT.site, river: { inflowBearingCdeg: 18_000, mouth: 'none' } } };
    const [a, b] = [runOn(true, south, 5), runOn(false, south, 5)];
    const [s6a, s6b] = [a, b].map((x) => x.model.data.get('s6') as S6Output);
    expect([heads(s6a), heads(s6b), left(s6b)]).toEqual([['bridge:19/end:0'], [], []]);
    expect(s6b.report.seeds).toBe(s6a.report.seeds);
    for (const s of ['S1', 'S3', 'S4', 'S5']) expect(b.model.stageRoots.get(s), s).toEqual(a.model.stageRoots.get(s));
    expect(canonicalText(b.model.data.get('districts'))).not.toBe(canonicalText(a.model.data.get('districts')));
    expect(b.model.stageRoots.get('S6')).not.toEqual(a.model.stageRoots.get('S6'));'''),
])
sub('test/districts/q133.test.ts',[
('''    // class A's seeds left the buffer rung with M0-a-08 S6 (on the tree of round S4 it held every seed but 195)
    expect(buffered).toEqual([253, 476]);''','''    // every one of the eight ends in a ribbon outside its wall since M0-c-04 S10, whose edge is the perimeter itself: no
    // offset is made, so no rung stands (the captured inputs above keep the rungs)
    expect(buffered).toEqual([]);'''),
('''      expect(simpleCcw(s6.perimeter), `seed ${String(seed)}`).toBe(true);
''','''      expect(simpleCcw(s6.perimeter), `seed ${String(seed)}`).toBe(true);
      expect(s6.perimeter, `seed ${String(seed)}`).toEqual(mergeCollinear(d.edge));
'''),
('''function deriveThroughS6(seed: number): { bugs: string[]; s6: S6Output | undefined; warnings: Record<string, number> } {''','''function deriveThroughS6(seed: number): { bugs: string[]; s6: S6Output | undefined; edge: readonly LatticePoint[]; warnings: Record<string, number> } {'''),
('''  return { bugs: out.report.bugs.map((b) => `${b.stage}:${b.cls}`), s6: out.model.data.get('s6') as S6Output | undefined, warnings''','''  const growth = out.model.data.get('s5.growth') as GrowthState | undefined;
  const last = growth?.stages[growth.lastWithLand - 1].boundary;
  return { bugs: out.report.bugs.map((b) => `${b.stage}:${b.cls}`), s6: out.model.data.get('s6') as S6Output | undefined, edge: last?.ribbon === true ? last.set.outline : [], warnings'''),
('FLAT_BLUEPRINT, isSumRing, OVERLAY_TOLERANCE_CM, registerBase, run, simpleCcw, type S6Output }','FLAT_BLUEPRINT, isSumRing, mergeCollinear, OVERLAY_TOLERANCE_CM, registerBase, run, simpleCcw, type GrowthState, type S6Output }'),
('''// into two counter-clockwise lobes)''','''// into two counter-clockwise lobes)''') if False else ('''the buffer rung reported where it stood`''','''which is the last stage's own edge`'''),
])
