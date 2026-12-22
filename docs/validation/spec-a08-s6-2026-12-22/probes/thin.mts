// How often does the overlay's label of a thin face disagree with the inputs' exact winding at a point inside it?
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const root = process.cwd();
const at = (p: string) => pathToFileURL(join(root, p)).href;
const W: any = await import(at('packages/kernel/src/arr/winding.ts'));
const P: any = await import(at('packages/layout/src/districts/perimeter.ts'));
const G: any = await import(at('packages/layout/src/siting/geom.ts'));
const fx = JSON.parse(readFileSync(join(root, 'packages/layout/test/districts/fixtures/q133-inputs.json'), 'utf8'));
const cases = Array.isArray(fx) ? fx : (fx.cases ?? fx.inputs ?? fx.runs ?? Object.values(fx));
const wind = (ring: any[], x: number, y: number): number => { let w = 0; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; if (a.y <= y ? b.y > y : b.y <= y) { const c = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x); if (b.y > a.y ? c > 0 : c < 0) w += b.y > a.y ? 1 : -1; } } return w; };
const d = 5000;
for (const c of cases) {
  const name = String(c.name ?? c.label ?? c.id ?? `${c.run ?? ''} ${c.seed ?? ''}`);
  const raw = c.boundary ?? c.ring ?? c.b;
  const b = P.mergeCollinear(raw.map((q: any) => (Array.isArray(q) ? { x: q[0], y: q[1] } : q)));
  const full = P.convolution(b, d, 'arc');
  const t0 = performance.now(); const ov = W.buildOverlay([[b.slice()], [full]]); const t1 = performance.now();
  if (!ov.ok) { console.log(name, 'overlay refused'); continue; }
  const lab = W.windingLabels(ov.value); const p = ov.value.plat; const O = p.halfEdges.origin, X = p.vertices.x, Y = p.vertices.y, N = p.halfEdges.next;
  const first = new Map<number, number[]>(); const seen = new Uint8Array(lab.faceOf.length); const loops = new Map<number, number[][]>();
  for (let h = 0; h < lab.faceOf.length; h++) { const f = lab.faceOf[h]; if (f < 0 || seen[h]) continue; const cyc: number[] = []; let g = h; do { seen[g] = 1; cyc.push(O[g]); g = N[g]; } while (g !== h); if (!loops.has(f)) loops.set(f, []); loops.get(f)!.push(cyc); }
  let thin = 0, wrongAny = 0, wrongIn = 0; const bad: string[] = [];
  for (const [f, ls] of loops) {
    let a2 = 0, per = 0; for (const cyc of ls) for (let i = 0; i < cyc.length; i++) { const u = cyc[i], v = cyc[(i + 1) % cyc.length]; a2 += X[u] * Y[v] - X[v] * Y[u]; per += Math.hypot(X[v] - X[u], Y[v] - Y[u]); }
    const r = a2 / per; // twice the area over the perimeter: an upper bound of twice the inradius' lower bound (inradius ≥ A/P)
    if (a2 / 2 / per > 52) continue; thin++;
    // a witness inside: the middle of the widest vertical-ish chord — take the midpoint of the longest horizontal chord at the mean height of an ear
    const cyc = ls[0]; if (ls.length > 1) continue; let best: any = null;
    const ring = cyc.map((v) => ({ x: X[v], y: Y[v] }));
    const ys = [...new Set(ring.map((q) => q.y))].sort((m, n) => m - n);
    for (let i = 0; i + 1 < ys.length; i++) { const y = (ys[i] + ys[i + 1]) / 2; const xs: number[] = []; for (let j = 0; j < ring.length; j++) { const s = ring[j], t = ring[(j + 1) % ring.length]; if (s.y <= y ? t.y > y : t.y <= y) xs.push(s.x + ((t.x - s.x) * (y - s.y)) / (t.y - s.y)); } xs.sort((m, n) => m - n); for (let j = 0; j + 1 < xs.length; j += 2) if (best === null || xs[j + 1] - xs[j] > best.w) best = { w: xs[j + 1] - xs[j], x: (xs[j] + xs[j + 1]) / 2, y }; }
    if (best === null) continue; const ex = [wind(b, best.x, best.y), wind(full, best.x, best.y)]; const wl = lab.winding.get(f);
    if (ex[0] !== wl[0] || ex[1] !== wl[1]) { wrongAny++; if ((ex[0] !== 0 || ex[1] !== 0) !== (wl[0] !== 0 || wl[1] !== 0)) { wrongIn++; bad.push(`${JSON.stringify(wl)}→${JSON.stringify(ex)} ${(a2 / 2 / 1e4).toFixed(3)} m² @${best.x.toFixed(0)},${best.y.toFixed(0)}`); } }
  }
  console.log(name, 'faces', loops.size, 'thin', thin, 'label ≠ exact', wrongAny, 'of them flipping in/out', wrongIn, bad.slice(0, 6).join(' | '), 'overlay', (t1 - t0).toFixed(0), 'ms');
}
