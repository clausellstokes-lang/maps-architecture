# builds survey.mts from the tests' own text
T='/home/user/maps-architecture/plat/packages/layout/test/'
b=open(T+'backbone/backbone.test.ts').read()
f=b[b.index('function worstParallelRun'):b.index('describe("§13.2')]
w=open(T+'enceinte/water.test.ts').read()
g=w[w.index('function bankToBank'):w.index("describe(",w.index('function bankToBank'))]
s=open(T+'enceinte/strips.test.ts').read()
h=s[s.index('const WAY_SPAN_NODES') if 'const WAY_SPAN_NODES' in s else s.index('function ways'):s.index('const SEEDS')]
o=s
i=s.find('function ownedFaces'); own='' if i<0 else s[i:s.index('\n}\n',i)+3]
open('probe/survey.mts','w').write('''// @ts-nocheck
import { appendFileSync } from 'node:fs';
const [plat, out, what, ...seeds] = process.argv.slice(2);
const T = plat + '/packages/layout/test/';
const B = await import(T + 'backbone/support.ts'); const E = await import(T + 'enceinte/support.ts'); const G = await import(T + 'growth/s5cd/support.ts');
const { tableView } = await import(plat + '/packages/tables/src/index.ts');
const WAYS = tableView().table('ways'); const { key, wayEdges, wayLine } = B; const segDist = B.segDist;
const { closedChain, ringDist, WALL, RIVER, edgesWith, insideRing } = E; const ownedFaces = E.ownedFaces;
'''+f+g+h+'''
const say = (o) => appendFileSync(out, JSON.stringify(o) + '\\n');
const SHARES = G.SHARES ?? null;
for (const q of seeds) { const seed = Number(q); try {
 if (what === 'spines') { const run = B.cityRun(seed); const cls = new Map(run.s4.network.ways.map((w) => [w.id, w.class])); const sep = (a, b) => Math.max(WAYS.num(cls.get(a), 'separationM'), WAYS.num(cls.get(b), 'separationM')) * 100;
  const all = wayEdges(run.plat); const pairs = []; const ids = [...all.keys()]; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const m = new Map([[ids[i], all.get(ids[i])], [ids[j], all.get(ids[j])]]); const v = worstParallelRun(m, sep); if (v > 1500) pairs.push([ids[i], ids[j], Math.round(v)]); }
  say({ what, seed, worst: Math.round(worstParallelRun(all, sep)), pairs }); }
 if (what === 'strips') { const c = E.smallCommitted(seed); const strips = [...ownedFaces(c, 'wall_strip:1-inner'), ...ownedFaces(c, 'wall_strip:1-outer')]; let low = Infinity; const h = ways(c)[0].h; for (const w of ways(c)) for (const { ring } of strips) for (const p of ring) low = Math.min(low, pathDist(p, w.path)); const wall = closedChain(c.plat, WALL); const d = (ls) => ls.flatMap((l) => l.slice(2, -2).map((p) => ringDist(p, wall))).sort((a, b) => a - b); const di = d(c.commit.strips.lines.inner); const dq = d(c.commit.strips.lines.outer); say({ what, seed, h, low: Math.round(low * 10) / 10, inner: [di[0], di.at(-1)].map(Math.round), outer: [dq[0], dq.at(-1)].map(Math.round) }); }
 if (what === 'water') { const c = E.riverCommitted(seed); const L = c.slice.lattice; const s = c.slice.levelSet; let far = 0; let wet = 0; L.points.forEach((p, i) => { if (s.selected[i] === 1) { if (L.water[i] === 1) wet++; else if (p.x > 34000) far++; } }); say({ what, seed, passages: bankToBank(s.outline), waterGates: c.commit.waterGates.length, farLand: far, wet, reach: Math.max(...s.outline.map((p) => p.x)), routesFar: c.slice.routes.filter((r) => L.points[r.nodes.at(-1)].x > 34000).length }); }
 if (what === 'trace') { const c = E.cityCommitted(seed); const r = c.commit.traced.report; say({ what, seed, simplify: r.simplify, rungs: r.rungs.length, outline: c.slice.levelSet.outline.length }); }
 if (what === 'capacity') { const g = G.fixtureGrown(seed, {}); const [d1, d2] = g.run.capacity; const faces = [...d1.check.faces, ...d2.check.faces].filter((x) => x.builtCm2 > 0); const total = faces.reduce((a, x) => a + x.builtCm2, 0); const big = Math.max(...faces.map((x) => x.builtCm2)); let cum = 0; let off = 0; for (let i = 0; i < 5; i++) { cum += [0.1, 0.25, 0.3, 0.2, 0.1, 0.05][i]; const share = (globalThis.SH ?? null); } const land = d2.check.cuts.cuts.map((cut) => faces.filter((x) => x.value < cut).reduce((a, x) => a + x.builtCm2, 0) / total); const at = d2.check.cuts.cuts.map((cut) => faces.filter((x) => x.value === cut).reduce((a, x) => a + x.builtCm2, 0) / total); say({ what, seed, faces: faces.length, total, big: big / total, below: land.map((v) => +v.toFixed(4)), atCut: at.map((v) => +v.toFixed(4)), streets: g.run.growth.map((r) => r.streets.length) }); }
} catch (e) { say({ what, seed, threw: String(e.stack ?? e).slice(0, 300) }); } }
''')
