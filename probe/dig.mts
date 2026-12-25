// dig.mts <plat> <family> <seeds...>: S3's digest, detail, narrowest fold
import { createHash } from 'node:crypto';
const [plat, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`); const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT; const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const bp = ({ flat: L.FLAT_BLUEPRINT, river, relief60 } as any)[family];
for (const seed of seeds.map(Number)) {
  const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base'); const det: string[] = [];
  pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => { const n = K.stageText(s.id); return Object.freeze({ ...s, run: ['S1', 'S3'].includes(n) ? (...a: any[]) => { const q = s.run(...a); if (!q.ok) det.push(n + ' ' + q.code + ' ' + q.detail); return q; } : () => K.ok({}) }); }));
  const q = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }).model.data.get('s3.slice');
  if (!q) { console.log(seed, 'none', det.join().slice(0, 200)); continue; }
  const l = q.levelSet; const r = l.outline; const s = [0]; r.forEach((p: any, i: number) => { const w = r[(i + 1) % r.length]; s.push(s[i] + Math.hypot(w.x - p.x, w.y - p.y)); }); const T = s[r.length]; let fold = Infinity; const N = r.length; const pd = (p: any, a: any, b: any) => { const dx = b.x - a.x, dy = b.y - a.y, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + u * dx - p.x, a.y + u * dy - p.y); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (j === i || j === (i + N - 1) % N) continue; const w = Math.min(...[s[j], s[j + 1]].map((t) => { const x = Math.abs(t - s[i]); return Math.min(x, T - x); })); if (w < 3000) continue; const d = pd(r[i], r[j], r[(j + 1) % N]); if (d < w / 2) fold = Math.min(fold, d); }
  const R: any = await import(`${plat}/packages/layout/src/siting/rounded.ts`); const sp = R.spannedWater(q.field, l.selected, 15000); let open = 0; for (let i = 0; i < sp.length; i++) if (sp[i] === 1 && l.selected[i] === 0) open++;
  console.log(seed, createHash('sha256').update(JSON.stringify([q.picks.map((p: any) => p.node), q.routes.map((x: any) => x.nodes), [...l.selected].join(''), l.contour, l.outline, q.gates, [...(l.rounded?.share ?? [])], l.rounded?.level])).digest('hex').slice(0, 16), 'fold m', Math.round(fold / 10) / 10, 'open', open, 'gates', q.gates.length, det.join().slice(0, 200));
}
