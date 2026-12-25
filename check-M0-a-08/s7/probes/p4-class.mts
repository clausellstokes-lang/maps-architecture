const lp = (x: number, y: number): P => ({ x, y }) as P;
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const wind = (rings: readonly (readonly P[])[], px: number, py: number): number => {
  let w = 0;
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i += 1) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const c = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
      if (a.y <= py && b.y > py) { if (c > 0) w += 1; } else if (b.y <= py && a.y > py) { if (c < 0) w -= 1; }
    }
  }
  return w;
};
const segDist = (px: number, py: number, a: P, b: P): number => {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  let t = l === 0 ? 0 : ((px - a.x) * dx + (py - a.y) * dy) / l;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - a.x - t * dx, py - a.y - t * dy);
};
const ringsDist = (rings: readonly (readonly P[])[], px: number, py: number, open = false): number => {
  let best = Infinity;
  for (const ring of rings) for (let i = 0; i + (open ? 1 : 0) < ring.length; i += 1) best = Math.min(best, segDist(px, py, ring[i], ring[(i + 1) % ring.length]));
  return best;
};
function samples(r: () => number, sets: readonly (readonly (readonly P[])[])[], n: number): [number, number][] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const vs: P[] = [];
  for (const s of sets) for (const ring of s) for (const p of ring) { vs.push(p); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  const out: [number, number][] = [];
  if (vs.length === 0) return out;
  for (let i = 0; i < n; i += 1) out.push([int(r, x0 - 3, x1 + 3) + 0.5, int(r, y0 - 3, y1 + 3) + 0.5]);
  for (let i = 0; i < n; i += 1) { const v = vs[int(r, 0, vs.length - 1)]; out.push([v.x + int(r, -4, 3) + 0.5, v.y + int(r, -4, 3) + 0.5]); }
  return out;
}
function randRing(r: () => number, box: number, cx = 0, cy = 0): R {
  const n = int(r, 3, 7);
  return Array.from({ length: n }, () => lp(cx + int(r, -box, box), cy + int(r, -box, box)));
}
function starRing(r: () => number, cx: number, cy: number, rad: number): R {
  const n = int(r, 3, 9);
  const angs = Array.from({ length: n }, () => r() * Math.PI * 2).sort((a, b) => a - b);
  const pts = angs.map((a) => { const q = rad * (0.4 + 0.6 * r()); return lp(Math.round(cx + q * Math.cos(a)), Math.round(cy + q * Math.sin(a))); });
  const out: R = [];
  for (const p of pts) if (out.length === 0 || out[out.length - 1].x !== p.x || out[out.length - 1].y !== p.y) out.push(p);
  return out;
}
// re-entry seat: classify P4's "overlap without a hole" cases (the engine's own pairwise cut shows no hole) against the oracles as drawn and the rings rounded together
import { writeFileSync } from 'node:fs';
const S = '/home/user/maps-scratch/waves/check-M0-a-08/s7';
const tk = await import(`${S}/mirror/packages/testkit/src/index.ts`);
const rj = await import(`${S}/mirror/packages/testkit/src/invariants/regionJudge.ts`);
const { tileRings } = await import(`${S}/mirror/packages/kernel/src/arr/tileRings.ts`);
const { cutRegion } = await import(`${S}/mirror/packages/kernel/src/arr/onePass.ts`);
await tk.loadOracles();
const SEED = Number(process.argv[2]); const N = Number(process.argv[3] ?? '20000');
const J = JSON.stringify;
const area2 = (q: readonly P[]): number => q.reduce((s, a, i) => s + a.x * q[(i + 1) % q.length].y - a.y * q[(i + 1) % q.length].x, 0);
const holeBy = (rings: any[], i: number): (boolean | null)[] => ['clipper2', 'polygon-clipping'].map((e) => { const o = i === 0 ? tk.oracleBoolean('union', [rings[0]], [], 'nonzero', e) : tk.oracleBoolean('difference', [rings[i]], rings.slice(0, i), 'nonzero', e); return o.ok ? rj.hasHole(o.rings) : null; });
const r = rng(SEED + 3);
const st: any = { seed: SEED, cases: 0, overlap: 0, holeless: 0, drawnHole: 0, snappedOnly: 0, neither: 0, noAnswer: 0, rows: [] as any[] };
for (let i = 0; i < N; i += 1) {
  const rad = [12, 300, 9000][i % 3];
  const rings: R[] = Array.from({ length: int(r, 2, 6) }, () => starRing(r, int(r, -rad, rad), int(r, -rad, rad), rad));
  st.cases += 1;
  const res: any = tileRings(rings);
  if (res.ok) { samples(r, [rings], 40); continue; }
  if (!(res.code === 'E_DEGENERATE' && res.detail === 'overlap')) { st.rows.push({ i, other: `${res.code} ${res.detail}` }); continue; }
  st.overlap += 1;
  const c: any = cutRegion([[rings[res.ring]], rings.slice(0, res.ring)], [(v: ArrayLike<number>) => v[0] !== 0 && v[1] === 0]);
  const holes = c.ok ? c.value[0].filter((q: R) => area2(q) < 0) : [];
  if (holes.length > 0) continue;
  st.holeless += 1;
  const drawn = holeBy(rings, res.ring);
  const snapped = holeBy(rj.snapRoundTogether(rings), res.ring);
  // the joint cut's own hole: its area, and how much of it truly lies outside the piece as drawn (exact winding of the input at a fine grid)
  const joint: any = cutRegion(rings.map((q) => [q]), rings.map((_, k) => (w: ArrayLike<number>) => { for (let j = 0; j < k; j += 1) if (w[j] !== 0) return false; return w[k] !== 0; }), 'thirdEdge');
  const jh: R[] = joint.ok ? joint.value[res.ring].filter((q: R) => area2(q) < 0) : [];
  const info = jh.map((h) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const p of h) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    let inHole = 0, trulyOut = 0; const step = Math.max(0.05, Math.max(x1 - x0, y1 - y0) / 80);
    for (let x = x0 + step / 2; x < x1; x += step) for (let y = y0 + step / 2; y < y1; y += step) { if (wind([h], x, y) === 0) continue; inHole += 1; const inPiece = wind([rings[res.ring]], x, y) !== 0 && rings.slice(0, res.ring).every((q) => wind([q], x, y) === 0); if (!inPiece) trulyOut += 1; }
    return { areaCm2: -area2(h) / 2, n: h.length, box: [x1 - x0, y1 - y0], inHole, trulyOut };
  });
  const cls = drawn.includes(true) ? 'drawnHole' : drawn.every((x) => x === null) ? 'noAnswer' : snapped.includes(true) ? 'snappedOnly' : 'neither';
  st[cls] += 1;
  st.rows.push({ i, rad, ring: res.ring, at: res.at, cls, drawn, snapped, holes: info, rings: cls === 'drawnHole' ? undefined : rings });
}
writeFileSync(`${S}/probes/out2/p4class-${SEED}.json`, J(st, null, 1));
console.log(J({ ...st, rows: st.rows.length }));
