// course.test.ts: which seeds show each title's property, from seed 1 upward. arg: family, from, to
import { flatFixture, s3Slice, type S3Slice, type Site, type Lattice } from '@@/packages/layout/src/index.ts';
import { digestOf, EVEN, onGround, smallSite, tilted } from '@@/packages/layout/test/siting/support.ts';
const [fam, from, to] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const NEAR_CM = 4000;
const cone = (seed: number, grade: number, opts = {}): Site => onGround(smallSite(seed, { tables: EVEN, ...opts }), (x, y) => 500_000 - grade * Math.hypot(x, y));
function bends(l: Lattice, nodes: readonly number[]) {
  const p = nodes.map((i) => l.points[i]); const along = p.map(() => 0);
  for (let i = 1; i < p.length; i += 1) along[i] = along[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  let near = 0; let backs = 0;
  for (let i = 1; i < p.length; i += 1) {
    if (p.some((q, j) => Math.abs(along[j] - along[i]) > 10_000 && Math.hypot(q.x - p[i].x, q.y - p[i].y) < NEAR_CM)) near += along[i] - along[i - 1];
    if (i + 1 === p.length) continue;
    const turn = Math.abs(Math.atan2(p[i + 1].y - p[i].y, p[i + 1].x - p[i].x) - Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x));
    if (Math.min(turn, 2 * Math.PI - turn) > (99.8 * Math.PI) / 180) backs += 1;
  }
  return { near, backs };
}
const beside = (s: S3Slice, u: number): boolean => [0, 1, 2, 3, 4, 5].some((d) => s.lattice.adjacency[6 * u + d] !== -1 && s.levelSet.selected[s.lattice.adjacency[6 * u + d]] !== s.levelSet.selected[u]);
const direction = (l: Lattice, u: number, v: number): number => [0, 1, 2, 3, 4, 5].find((d) => l.adjacency[6 * u + d] === v) ?? -1;
const leaves = (s: S3Slice, r: any): number => r.nodes.findIndex((v: number) => s.levelSet.selected[v] === 0) - 1;
const runsOf = (a: readonly number[], b: readonly number[]): number[][] => {
  const place = new Map(b.map((x, k) => [x, k])); const out: number[][] = []; let last: number | undefined;
  for (const x of a) { const k = place.get(x); if (k !== undefined) { if (last === undefined || Math.abs(k - last) !== 1) out.push([]); out[out.length - 1].push(x); } last = k; }
  return out;
};
for (let seed = from; seed <= to; seed += 1) {
  if (fam === 'flat') {
    const s = s3Slice(flatFixture(seed));
    const far = (nodes: readonly number[], at: number): number => [...nodes.slice(0, Math.max(0, at - 4)), ...nodes.slice(at + 6)].filter((v) => beside(s, v)).length;
    const was = s.solvedRoutes.map((r) => far(r.nodes, leaves(s, r)));
    const now = s.gates.map((g, i) => far(s.routes[i].nodes, g.routeIndex));
    // straight inside
    const st: string[] = [];
    s.gates.forEach((g, i) => {
      const w = s.solvedRoutes[i].nodes; const at = leaves(s, s.solvedRoutes[i]); const d = direction(s.lattice, ...(g.edge as [number, number]));
      const inw = w.slice(0, at + 1).slice().reverse(); const back = (d + 3) % 6;
      const steps = inw.slice(1).map((v, k) => direction(s.lattice, inw[k], v)).slice(0, 4);
      const again = steps.indexOf(back);
      const { nodes } = s.routes[i]; const [u, v] = [nodes[g.routeIndex], nodes[g.routeIndex - 1]];
      const straight = beside(s, s.lattice.adjacency[6 * u + back]);
      if (again >= 1 && steps.slice(0, again).every((x) => [1, 5].includes(Math.abs(x - back))) && straight && !beside(s, v)) st.push(`${g.ordinal}(again ${again})`);
    });
    console.log(seed, 'n', s.gates.length, 'ha', s.site.land.stagesHa[0], 'far', was.reduce((a, b) => a + b, 0), '->', now.reduce((a, b) => a + b, 0), 'inside', st.join(' '), 'rungs', s.report.gateRungs.map((r) => r.rung).join());
  } else if (fam === 'tilt') {
    const s = s3Slice(tilted(flatFixture(seed, { tables: EVEN }), 0.2, 0.05));
    console.log(seed, 'n', s.gates.length, 'rungs', s.report.gateRungs.map((r) => r.rung).join(), 'laid', s.routes.filter((r, i) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()).length);
  } else {
    const grade = Number(fam);
    const s = s3Slice(cone(seed, grade));
    const was = s.solvedRoutes.map((r) => bends(s.lattice, r.nodes)); const now = s.routes.map((r) => bends(s.lattice, r.nodes));
    const meet: string[] = [];
    for (let j = 1; j < s.routes.length; j += 1) for (let i = 0; i < j; i += 1) {
      const rs = runsOf(s.routes[i].nodes, s.routes[j].nodes);
      if (rs.length >= 2) meet.push(`${i}x${j}:${rs.map((r) => (r.every((v) => s.levelSet.selected[v] === 1) ? 'in' : r.every((v) => s.levelSet.selected[v] === 0) ? 'out' : 'both')).join('+')}`);
    }
    console.log(seed, 'n', s.gates.length, 'ha', s.site.land.stagesHa[0], 'near', was.map((b) => Math.round(b.near)).join(), '->', s.report.nearCm.join(), 'backs', was.map((b) => b.backs).join(), '->', now.map((b) => b.backs).join(), 'meet', s.report.meetAgain, meet.join(' '), 'rungs', s.report.gateRungs.map((r) => r.rung).join(), digestOf(s));
  }
}
