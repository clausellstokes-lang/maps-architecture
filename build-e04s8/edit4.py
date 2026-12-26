R='/home/user/maps-architecture/plat/packages/layout/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('test/pipeline/base/run.test.ts',[('''    expect(inp.boundary).toEqual(last?.set.outline);
''','''    expect(inp.boundary).toEqual(last?.set.outline);
    // S6 is told of a ribbon by the last boundary's own word, and of nothing else (M0-e-04 S8)
    expect(inp.ribbon).toBe(last?.ribbon === true ? true : undefined);
    for (const ribbon of [true, false]) {
      const stages = state.stages.map((st, i) => (i !== state.lastWithLand - 1 || st.boundary === null ? st : { ...st, boundary: ribbon ? { ...st.boundary, ribbon } : (({ ribbon: _own, ...plain }) => plain)(st.boundary) }));
      const told = baseS6Input({ bp: { ...FLAT, seed: 1 }, slice, commit, state: { ...state, stages }, water: { bodies: [], bridges: [] }, terrain: slice.site.terrain }, r.model.kernel, ctx);
      expect(told.ok && told.value.ribbon).toBe(ribbon ? true : undefined);
    }
''')])
sub('test/districts/q133.test.ts',[
('''      // the count law on the integrated run (Q217): N_d ± 1
      expect(Math.abs(s6.districts.length - s6.report.nd),''','''      // the count law on the integrated run (Q217): N_d ± 1 inside the last wall, the districts outside it beside them (S8)
      expect(Math.abs(s6.districts.length - s6.report.apart.length - s6.report.nd),'''),
])
sub('test/districts/q217.test.ts',[('''|L − N_d| ≤ 1, the wards’ median below the town’s, no face unowned`''','''|L − N_d| ≤ 1 inside the last wall, the wards’ median below the town’s, no face unowned`'''),
('''      expect(Math.abs(o.districts.length - o.report.nd), `${String(o.districts.length)} against ${String(o.report.nd)}`).toBeLessThanOrEqual(1);
''','''      const apart = new Set(o.report.apart);
      const inside = o.districts.length - apart.size;
      expect(apart.size).toBeGreaterThan(0);
      expect(Math.abs(inside - o.report.nd), `${String(inside)} against ${String(o.report.nd)}`).toBeLessThanOrEqual(1);
'''),
('''toBeLessThan(median(alive.map((d) => d.areaCm2)));
      expect(o.report.unowned).toBe(0);''','''toBeLessThan(median(alive.filter((d) => !apart.has(d.seed.order)).map((d) => d.areaCm2)));
      expect(o.report.unowned).toBe(0);''')])
# reflow the loan's comment
sub('src/pipeline/base.ts',[(''' * (x-04 note 8; C-0443 (4)): live, no water (the face or its L0 parent a water body's), owned by no one or still by an S1
 * land component (`land:<n>`), with a point inside the boundary or the ring. Every other owner — a reservation, a wall strip, a district — is land S6 took or keeps by rule, so the
 * count is''',''' * (x-04 note 8; C-0443 (4)): live, no water (the face or its L0 parent a water body's), owned by no one or still by an S1
 * land component (`land:<n>`), with a point inside the boundary or the ring. Every other owner — a reservation, a wall
 * strip, a district, or the hinterland for a scrap outside a ribbon town's wall — is land S6 took or keeps by rule, so the
 * count is''')])
