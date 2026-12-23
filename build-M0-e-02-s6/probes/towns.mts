// towns.mts <fixture> <config> <seeds a,b,c | from-to> <out.jsonl>: S1 of a census town at CITY through the spike's own registry, stopped after S1:
// refusal or report, the river's outcome rows, every body's course, knots and widths, the crossing sites, the outfalls, the committed water's area
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { baseArena, run } from 'TREE/packages/layout/src/index.ts';
import { stageText } from 'TREE/packages/kernel/src/index.ts';
import { spikeRegistry } from 'TREE/bench/src/site/compose.ts';
import { fixtureNamed } from 'TREE/bench/src/site/fixtures.ts';
import { leftFaces } from 'TREE/packages/site/src/water/faces.ts';
import { GROUND_KEY } from 'TREE/packages/site/src/terrain/heightfield.ts';
const [f, c, list, out] = process.argv.slice(2);
const seeds = list.includes('-') ? Array.from({ length: Number(list.split('-')[1]) - Number(list.split('-')[0]) + 1 }, (_, i) => Number(list.split('-')[0]) + i) : list.split(',').map(Number);
const done = new Set<number>(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).s) : []);
const sha = (o: unknown) => createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);
class Stop extends Error {}
const fx = fixtureNamed(f)!;
for (const seed of seeds) {
  if (done.has(seed)) continue;
  const cap: any = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() };
  const registry: any = spikeRegistry({ config: c as any }, cap);
  const product = registry.products.get('base');
  const res: any = { id: `${f} ${c} ${seed}`, s: seed };
  const bp: any = c === 'coarse' ? { ...fx.blueprint, river: 'coarse' } : fx.blueprint;
  const arena: any = baseArena(bp);
  product.stages.splice(0, product.stages.length, ...product.stages.map((s: any) => Object.freeze({ ...s, run(input: any, ctx: any) {
    if (stageText(s.id) !== 'S1') throw new Stop();
    const r = s.run(input, ctx);
    res.ok = r.ok;
    if (!r.ok) { res.detail = String(r.detail).slice(0, 400); return r; }
    const v = r.value.s1 ?? r.value; const river = r.value.river ?? r.value.s1?.river ?? cap.river; const rep = v.report;
    res.river = river && { rivers: river.rivers, warnings: river.warnings, requested: river.requested, ladder: sha(river.ladderUses) };
    res.rep = { dropped: rep.dropped, fallbacks: rep.fallbacks, retried: rep.retried, holds: rep.stageEnd.every((q: any) => q.holds), warnings: rep.warnings.length };
    res.sites = v.sites.map((q: any) => [q.water, q.type, q.arcCm, q.spanCm, q.deck[0].x, q.deck[0].y, q.deck[1].x, q.deck[1].y]);
    const T = v.terrain ?? r.value.terrain; res.outfalls = sha(T.outfalls); res.nOut = T.outfalls.length; res.frameOut = sha(T.outfalls.filter((o: any) => o.water === null)); res.heights = createHash('sha256').update(Buffer.from(T.heightCm.buffer)).digest('hex').slice(0, 16); res.flow = createHash('sha256').update(Buffer.from(T.flowAccum.buffer)).digest('hex').slice(0, 16);
    const k = ctx.kernel ?? input.kernel; const p = arena.plat ?? arena;
    const wf = new Set<number>(); for (const b of v.water.bodies) { const q = k.resolve(b.face, GROUND_KEY); if (q.view === 'faces') for (const z of q.faces) wf.add(z); }
    let a2 = 0; const O = p.halfEdges.origin; const X = p.vertices.x; const Y = p.vertices.y;
    for (const [h, face] of leftFaces(p)) if (wf.has(face as any)) { const a = O[h]; const b = O[h ^ 1]; a2 += X[a] * Y[b] - X[b] * Y[a]; }
    res.areaM2 = a2 / 2e4; res.wf = wf.size;
    res.bodies = v.water.bodies.map((b: any) => ({ id: b.id, course: b.course.map((q: any) => [q.x, q.y]), knots: sha([b.controls, b.nextControl]), w: Array.from(b.widthProfile) }));
    return r;
  } })));
  try { run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [arena] }); res.note = 'ran through'; } catch (e) { if (!(e instanceof Stop)) res.note = `threw ${String((e as any).stack).slice(0, 400)}`; }
  appendFileSync(out, JSON.stringify(res) + '\n');
}
