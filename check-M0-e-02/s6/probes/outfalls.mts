// outfalls.mts = census.mts plus terrain.outfalls (S1 (9)) per town
// census.mts <fixture> <config> <seed list a,b,c | from-to> <out.jsonl> — check/M0-e-02-close-s6's own census probe:
// one census town through the spike's registry (M0-e-06's composition), stopped after S1; one JSON line a town with the
// river report, S1's report, the crossing sites and each water body's course, controls, widths and committed area.
// Bundled once from the base's sources (mB) and once from the round's (m1); re-entrant by the ids already in the file.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { baseArena, run } from 'TREE/packages/layout/src/index.ts';
import { stageText } from 'TREE/packages/kernel/src/index.ts';
import { spikeRegistry } from 'TREE/bench/src/site/compose.ts';
import { GROUND_KEY } from 'TREE/packages/site/src/terrain/heightfield.ts';
import { fixtureNamed } from 'TREE/bench/src/site/fixtures.ts';

const [f, c, seedArg, out] = process.argv.slice(2);
const fx = fixtureNamed(f)!;
const seeds: number[] = seedArg.includes('-') ? (() => { const [a, b] = seedArg.split('-').map(Number); const o: number[] = []; for (let s = a; s <= b; s += 1) o.push(s); return o; })() : seedArg.split(',').map(Number);
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.length > 0).map((l) => JSON.parse(l).id) : []);
class Stop extends Error {}
const sha = (a: ArrayLike<number>): string => createHash('sha256').update(Buffer.from(Int32Array.from(a as number[]).buffer)).digest('hex').slice(0, 16);
const area2 = (r: number[][]): number => { let s = 0; for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };

for (const seed of seeds) {
  const id = `${f} ${c} ${String(seed)}`;
  if (done.has(id)) continue;
  const cap: any = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() };
  const registry: any = spikeRegistry({ config: c as 'default' | 'coarse' }, cap);
  const product = registry.products.get('base');
  const rec: any = { id, s1: null };
  let ran = false;
  product.stages.splice(0, product.stages.length, ...product.stages.map((s: any) => Object.freeze({ ...s, run(input: any, ctx: any) {
    const name = stageText(s.id);
    if (name !== 'S1') { if (ran) throw new Stop(); return s.run(input, ctx); }
    const r = s.run(input, ctx);
    ran = true;
    if (!r.ok) { rec.s1 = { ok: false, code: r.code, detail: String(r.detail).slice(0, 300) }; return r; }
    const v = r.value.s1;
    const k = ctx.kernel;
    const p = k.plat(GROUND_KEY);
    rec.s1 = { ok: true, dropped: v.report.dropped, fallbacks: v.report.fallbacks, retried: v.report.retried, stageEndBad: v.report.stageEnd.filter((q: any) => !q.holds).map((q: any) => q.name), warnings: v.report.warnings.map((w: any) => w.code), runWarnings: (r.warnings ?? []).map((w: any) => w.code) };
    rec.river = v.river;
    rec.sites = v.sites.map((q: any) => ({ water: q.water, type: q.type, spanCm: q.spanCm, arcCm: q.arcCm, at: [q.at.x, q.at.y] }));
    rec.land = v.land.length;
    rec.outfalls = (v.terrain.outfalls ?? []).map((o: any) => JSON.stringify(o));
    rec.bridges = v.water.bridges.length;
    rec.heights = sha(v.terrain.heightCm);
    rec.accum = sha(v.terrain.flowAccum);
    rec.bodies = v.water.bodies.map((b: any) => {
      let faceArea: number | string = 0;
      let ringPts = 0;
      try {
        const view = k.resolve(b.face, GROUND_KEY);
        if (view.view === 'faces') {
          const L = p.faces[view.level];
          for (const fc of view.faces) {
            const h0 = L.outer[fc];
            const ring: number[][] = [];
            let h = h0;
            do { const o = p.halfEdges.origin[h]; ring.push([p.vertices.x[o], p.vertices.y[o]]); h = p.halfEdges.next[h]; } while (h !== h0 && ring.length < 1e6);
            faceArea += Math.abs(area2(ring)) / 2;
            ringPts += ring.length;
          }
        } else faceArea = `view ${String(view.view)}`;
      } catch (e) { faceArea = `threw ${String(e).slice(0, 120)}`; }
      return { id: b.id, kind: b.kind, flowTo: b.flowTo ?? null, course: b.course.map((q: any) => [q.x, q.y]), controls: b.controls.map((q: any) => [q.ordinal, q.at.x, q.at.y]), nextControl: b.nextControl, w: Array.from(b.widthProfile ?? []), faceArea, ringPts };
    });
    return r;
  } })));
  const bp: any = c === 'coarse' ? { ...fx.blueprint, river: 'coarse' } : fx.blueprint;
  try {
    const o: any = run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    rec.note = 'ran to the end'; rec.bugs = o.report.bugs;
  } catch (e) { rec.note = e instanceof Stop ? 'stopped after S1' : `threw ${String((e as Error).stack ?? e).slice(0, 400)}`; }
  rec.s1ms = cap.stageMs.get('S1') ?? null;
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
