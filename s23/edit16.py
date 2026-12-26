D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'hardening-s23.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("""describe('LINE 7 (notes row 182)""","""describe('LINE 1: the fold comes before the slide', () => {
  // the same tip through the engine (bandCore's `pieces` and `pinFirst` seams), the vertex at (100, 0) of an earlier batch: the
  // piece leaves the contact (129, 0) for the frame's far side, at (4000, y)
  it('a piece within attractCm of F\\'s boundary folds though its contact could slide; one that leaves it slides', () => {
    for (const [y, want] of [[20, 'folded'], [60, 'slid']] as const) {
      const p = framed();
      way(p, 'way:1', [[0, 0], [4000, 200]]);
      const [f] = own(p, 'district:1', [[3900, 100]]);
      readIn(p, 2, (o) => expect(pinContact(o as OpenTx, ringsOf(p, 1, f), P(100, 0), 1).ok).toBe(true));
      const r = tx(p, spec(2, AT_S9), (o) =>
        bandCore(o as OpenTx, [f], { widths: widthsOf({ 'way:1': { halfWidthCm: 100, ends: 'round' } }), edgeRole: 'kerb', entityOf: () => 'district:1', owner: null, vertexContacts: true, pieces: () => [{ points: [P(129, 0), P(4000, y)], closed: false }], pinFirst: [[f, 0, 0]] }),
      );
      expect(r.ok ? '' : r.detail).toBe('');
      expect(bandClosings(p).map((c) => c.kind), String(y)).toEqual([want]);
      if (want === 'slid') expect(bandClosings(p)[0]).toMatchObject({ contact: { x: 129, y: 0 }, pin: { x: 519, y: 0 }, dropped: [], next: { x: 4000, y } });
    }
  });
});

describe('LINE 7 (notes row 182)""")
sub("import { bandClosings, bandUnion, pinContact,","import { bandClosings, bandCore, bandUnion, pinContact,")
open(p,'w').write(s)
