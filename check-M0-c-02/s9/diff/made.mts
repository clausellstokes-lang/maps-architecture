// check/M0-c-02-close-s9, seat 2: one made case for the survivor O30 (no moved point within 2 m of the core).
// A ring of 600 m radius, the ground rising inward at 30 %, a core (the wall before) 9 m inside the edge, no gate.
// usage: tsx --conditions=plat-source made.mts <plat dir> ; MUT_PLAT=<mirror with the mutant>
type Pt = { x: number; y: number };
const PLAT = process.argv[2];
const REF = await import(`${PLAT}/packages/layout/src/enceinte/course.ts`);
const MUT = await import(`${process.env.MUT_PLAT as string}/packages/layout/src/enceinte/course.ts`);
const ring = (r: number, n: number): Pt[] => Array.from({ length: n }, (_, i) => ({ x: Math.round(r * Math.cos((2 * Math.PI * i) / n)), y: Math.round(r * Math.sin((2 * Math.PI * i) / n)) }));
const segDist = (p: Pt, a: Pt, b: Pt): number => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
};
const ringDist = (p: Pt, r: readonly Pt[]): number => Math.min(...r.map((a, i) => segDist(p, a, r[(i + 1) % r.length])));
for (const [inside, spacing] of [[900, 7000], [900, 3000], [600, 7000], [400, 3000]]) {
  const edge = ring(60000, 180);
  const core = [ring(60000 - inside, 360)];
  const c = { edge, streets: [], ways: [], waters: [], core, bandCm: 4000, height: (p: Pt): number => (60000 - Math.hypot(p.x, p.y)) * 0.003, near: () => [], pointSpacingCm: spacing, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1 };
  const row: Record<string, unknown> = { coreInsideCm: inside, spacing };
  for (const [name, m] of [['ref', REF], ['mut', MUT]] as const) {
    const r = m.layCourse(c);
    if ('why' in r) { row[name] = r.why; continue; }
    const onEdge = (p: Pt): boolean => ringDist(p, edge) < 1.5;
    const moved = r.line.filter((p: Pt) => !onEdge(p));
    row[name] = { n: r.line.length, moved: moved.length, nearestMovedToCoreCm: Math.round(Math.min(...moved.map((p: Pt) => ringDist(p, core[0]))) * 10) / 10, nearestAnyToCoreCm: Math.round(Math.min(...r.line.map((p: Pt) => ringDist(p, core[0]))) * 10) / 10, deepestInwardCm: Math.round(Math.max(...r.line.map((p: Pt) => 60000 - Math.hypot(p.x, p.y)))) };
  }
  console.log(JSON.stringify(row));
}
