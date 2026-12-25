const [plat, family, sd, ord] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`); const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const Sl: any = await import(`${plat}/packages/layout/src/siting/slice.ts`);
const river = L.RIVER_BLUEPRINT; const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const bp = ({ river, relief60, smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 } } as any)[family];
const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base'); let site: any; const S: any[] = [];
pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => { const n = K.stageText(s.id); return Object.freeze({ ...s, run: ['S1', 'S3'].includes(n) ? (...a: any[]) => { const q = s.run(...a); if (!q.ok) console.log(n, q.code, q.detail); if (n === 'S1' && q.ok) S.push(q.value); return q; } : () => K.ok({}) }); }));
// catch the slice: the lattice's own stream is asked, so the slice is rebuilt from the same site
const B: any = await import(`${plat}/packages/layout/src/pipeline/base.ts`);
const orig = B.baseSite; const G: any = globalThis; G.__grab = (x: any) => { site = x; };
const out = L.run(reg, { ...bp, seed: Number(sd) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const s = G.__SLICE; if (!s) { console.log('no slice kept'); process.exit(); }
const P = s.lattice.points; for (const g of s.gates) { if (ord !== undefined && g.ordinal !== Number(ord)) continue; const r = s.routes.find((x: any) => x.ordinal === g.ordinal), u = s.solvedRoutes.find((x: any) => x.ordinal === g.ordinal); const near = (p: any) => { let b = 1e9; const o = s.levelSet.outline; for (let i = 0; i < o.length; i++) { const a = o[i], c = o[(i + 1) % o.length]; const dx = c.x - a.x, dy = c.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); b = Math.min(b, Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)); } return Math.round(b / 100); }; console.log('gate', g.ordinal, g.at.x, g.at.y, 'relaid', r.nodes.join() !== u.nodes.join()); for (let i = 0; i < r.nodes.length; i++) console.log('  ', i, r.nodes[i], P[r.nodes[i]].x, P[r.nodes[i]].y, s.levelSet.selected[r.nodes[i]], r.middles.includes(r.nodes[i]) ? 'm' : '', near(P[r.nodes[i]]) + ' m', i === g.routeIndex ? '<-gate' : ''); }
