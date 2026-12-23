import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const root = process.cwd();
const at = (p: string) => pathToFileURL(join(root, p)).href;
const W: any = await import(at('packages/kernel/src/arr/winding.ts'));
const P: any = await import(at('packages/layout/src/districts/perimeter.ts'));
const G: any = await import(at('packages/layout/src/siting/geom.ts'));
const V: any = await import(at('packages/kernel/src/arena/index.ts')).catch(() => ({}));
const fx = JSON.parse(readFileSync(join(root, 'packages/layout/test/districts/fixtures/q133-inputs.json'), 'utf8'));
const cases = Array.isArray(fx) ? fx : (fx.cases ?? fx.inputs ?? fx.runs ?? Object.values(fx));
const tips: Record<string, [number, number]> = { '253': [-88421, 11549], '476': [87384, -27053], '3009257304': [18327, 2776] };
const wind = (ring: any[], x: number, y: number): number => { // exact enough for half-integer probes: crossing number with sign
  let w = 0;
  for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length];
    if (a.y <= y ? b.y > y : b.y <= y) { const c = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x); if (b.y > a.y ? c > 0 : c < 0) w += b.y > a.y ? 1 : -1; } }
  return w; };
for (const c of cases) {
  const name = String(c.name ?? c.label ?? c.id ?? `${c.run ?? ''} ${c.seed ?? ''}`);
  const key = Object.keys(tips).find((k) => name.includes(k)); if (!key) continue;
  const raw = c.boundary ?? c.ring ?? c.b;
  const b = P.mergeCollinear(raw.map((q: any) => (Array.isArray(q) ? { x: q[0], y: q[1] } : q)));
  const full = P.convolution(b, 5000, 'arc');
  const ov = W.buildOverlay([[b.slice()], [full]]);
  if (!ov.ok) { console.log(name, 'REFUSED', ov.detail); continue; }
  const lab = W.windingLabels(ov.value); const p = ov.value.plat; const O = p.halfEdges.origin, X = p.vertices.x, Y = p.vertices.y, N = p.halfEdges.next;
  const [tx, ty] = tips[key];
  const hs: number[] = []; for (let h = 0; h < lab.faceOf.length; h++) if (lab.faceOf[h] >= -1 && X[O[h]] === tx && Y[O[h]] === ty) hs.push(h);
  console.log('==', name, 'half-edges at the tip', hs.length);
  for (const h of hs) {
    const f = lab.faceOf[h]; const cyc: number[] = []; let g = h; do { cyc.push(O[g]); g = N[g]; } while (g !== h && cyc.length < 100000);
    let a2 = 0; for (let i = 0; i < cyc.length; i++) { const u = cyc[i], v = cyc[(i + 1) % cyc.length]; a2 += X[u] * Y[v] - X[v] * Y[u]; }
    // a witness: a point 30 % along the bisector from the tip between the two edges of this corner
    const prev = cyc[cyc.length - 1], nxt = cyc[1]; const u = [X[prev] - tx, Y[prev] - ty], v = [X[nxt] - tx, Y[nxt] - ty]; const lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
    const L = Math.min(lu, lv) * 0.6; const mx = tx + ((u[0] / lu + v[0] / lv) / 2) * L, my = ty + ((u[1] / lu + v[1] / lv) / 2) * L;
    console.log(' face', f, 'label', JSON.stringify(lab.winding.get(f)), 'verts', cyc.length, 'area m2', (a2 / 2 / 1e4).toFixed(3), 'corner', [X[prev], Y[prev]], [X[nxt], Y[nxt]], 'witness', mx.toFixed(1), my.toFixed(1), 'exact', [wind(b, mx, my), wind(full, mx, my)], cyc.length < 14 ? JSON.stringify(cyc.map((q) => [X[q], Y[q]])) : '');
  }
  // the outside face's depth near the tip: walk both ways from the tip along the outside corner and print the exact winding between the two sides
  const ho = hs.find((h) => lab.faceOf[h] === -1); if (ho === undefined) { console.log(' the outside does not touch the tip'); continue; }
  const cyc: number[] = []; let g = ho; for (let i = 0; i < 8; i++) { cyc.push(O[g]); g = N[g]; }
  const back: number[] = []; const prevOf = new Map<number, number>(); for (let h = 0; h < lab.faceOf.length; h++) if (lab.faceOf[h] >= -1) prevOf.set(N[h], h); g = ho; for (let i = 0; i < 8; i++) { g = prevOf.get(g) as number; back.push(O[g]); }
  console.log(' outside, forward', JSON.stringify(cyc.map((q) => [X[q], Y[q]])), 'back', JSON.stringify(back.map((q) => [X[q], Y[q]])));
  const near = full.map((q: any, i: number) => ({ i, d: Math.hypot(q.x - tx, q.y - ty), q })).filter((z: any) => z.d < 400).sort((x: any, y: any) => x.d - y.d).slice(0, 10);
  console.log(' full convolution near', JSON.stringify(near.map((z: any) => [z.i, z.q.x, z.q.y, Math.round(z.d)])));
}
