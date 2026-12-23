import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const root = process.cwd();
const at = (p: string) => pathToFileURL(join(root, p)).href;
const K: any = await import(at('packages/kernel/src/index.ts'));
const L: any = await import(at('packages/layout/src/index.ts'));
const P: any = await import(at('packages/layout/src/districts/perimeter.ts'));
const G: any = await import(at('packages/layout/src/siting/geom.ts'));
const fx = JSON.parse(readFileSync(join(root, 'packages/layout/test/districts/fixtures/q133-inputs.json'), 'utf8'));
const cases = Array.isArray(fx) ? fx : (fx.cases ?? fx.inputs ?? fx.runs ?? Object.values(fx));
console.log('keys', Object.keys(fx).slice(0, 8), 'n', cases.length, 'first', JSON.stringify(cases[0]).slice(0, 200));
const want = process.argv.slice(2);
const d = 5000;
for (const c of cases) {
  const name = String(c.name ?? c.label ?? c.id ?? `${c.run ?? ''} ${c.seed ?? ''}`);
  if (want.length && !want.some((w) => name.includes(w))) continue;
  const raw = c.boundary ?? c.ring ?? c.b;
  const b = P.mergeCollinear ? P.mergeCollinear(raw.map((q: any) => (Array.isArray(q) ? { x: q[0], y: q[1] } : q))) : raw;
  const full = P.convolution(b, d, 'arc');
  const t0 = performance.now();
  const u = K.booleans('union', [b.slice()], [full], 'nonzero');
  const ms = performance.now() - t0;
  if (!u.ok) { console.log(name, 'UNION REFUSED', u.code, u.detail.slice(0, 260), ms.toFixed(0), 'ms'); continue; }
  let best: any[] = [], area = 0;
  for (const r of u.value) { const a = K.area2(r); if (a > area) { area = a; best = r; } }
  const dist = (p: any) => { let m = Infinity; for (let i = 0; i < b.length; i++) m = Math.min(m, Math.sqrt(G.distToSegment2(p, b[i], b[(i + 1) % b.length]))); return m; };
  let w = Infinity, who: any = null, n104 = 0;
  best.forEach((p, i) => { const x = dist(p); if (x < d - 104) n104++; if (x < w) { w = x; who = [i, best[(i + best.length - 1) % best.length], p, best[(i + 1) % best.length]]; } });
  console.log(name, 'ring', best.length, 'deepest vertex', (d - w).toFixed(1), 'cm inside; vertices past 104:', n104, JSON.stringify(who), 'warnings', JSON.stringify(u.warnings.map((x: any) => [x.code, x.count])), ms.toFixed(0), 'ms');
}
