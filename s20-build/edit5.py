D='/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/'
def edit(f,pairs):
    s=open(D+f).read()
    for a,b,n in pairs:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w').write(s)
edit('later-fork.test.ts',[("    expect(nearer).toBeLessThanOrEqual(2);\n","    // Three of the eighteen, 396 m at the nearest: no start of their road lies farther in.\n    expect(nearer).toBe(3);\n",1)])
edit('later-bank.test.ts',[
("""/** Is a stage's land the asked land to a cell? */
function exactLand(g: GrowthState, b: StageBoundary): void {
  const cell = g.slice.lattice.cellAreaCm2;
  expect(Math.abs(Math.round(b.set.landCm2 / cell) - Math.round(b.askedCm2 / cell))).toBeLessThanOrEqual(1);
}
""","""/** Is a stage's land the asked land to a cell? The last one's with the land of its loose clusters, those a later road took away among them. */
function exactLand(g: GrowthState, s: GrowthStage): void {
  const b = s.boundary as StageBoundary;
  const loose = (s.outside?.clusters.clusters ?? []).reduce((n, c) => n + c.landCm2, 0);
  expect(Math.abs(b.set.landCm2 + loose - b.askedCm2)).toBeLessThanOrEqual(g.slice.lattice.cellAreaCm2);
}
/** The standing roads that lead to dry land beyond the river, before stage `k`: the nodes of each from the selection of stage `k` − 1 to that land. */
function roadsOver(g: GrowthState, k: number): { nodes: readonly number[]; way: readonly number[] }[] {
  const held = g.stages[k - 2].boundary?.set.selected ?? new Uint8Array(0);
  return [...g.outward, ...g.stages.slice(0, k - 1).flatMap((s) => s.roads)].flatMap(({ nodes }) => {
    const from = nodes.reduce((m, v, i) => (held[v] === 1 ? i : m), -1);
    const to = nodes.findIndex((v, i) => i > from && bankOfTown(g).own[v] === 0 && g.slice.lattice.water[v] === 0);
    return from < 0 || to < 0 ? [] : [{ nodes, way: nodes.slice(from + 1, to) }];
  });
}
""",1),
("    exactLand(g, b);\n    expect(s2.trace?.traced","    exactLand(g, s2);\n    expect(s2.trace?.traced",1),
("""  /** The own, dry nodes outside the selection of the last wall (stage `last`'s) that stand nearer both the river and that wall than 60 m. */
""","""  /** The own, dry nodes outside the selection of the last wall (stage `last`'s) that stand nearer both the river and that wall than 60 m, those of the bridge's own road apart (M0-c-04 S20, LINE 4). */
""",1),
("""    const held = g.stages[last - 1].boundary?.set.selected ?? new Uint8Array(0);
    return new Set(points.flatMap((p, i) => (water[i] === 0""","""    const held = g.stages[last - 1].boundary?.set.selected ?? new Uint8Array(0);
    const road = new Set(roadsOver(g, last + 1).flatMap((r) => r.way));
    return new Set(points.flatMap((p, i) => (!road.has(i) && water[i] === 0""",1),
("    exactLand(g, b);\n    expect(b.threshold","    exactLand(g, g.stages[2]);\n    expect(b.threshold",1),
("    exactLand(g, s2.boundary);\n","    exactLand(g, s2);\n",1),
("      exactLand(g, s3.boundary);\n","      exactLand(g, s3);\n",1),
])
