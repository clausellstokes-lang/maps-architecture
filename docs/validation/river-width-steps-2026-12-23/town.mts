// town.mts <fixture> <config> <seed> <upto: S1 | S4> <out.jsonl>: one census town through the spike's own registry, stopped
// after S1 or S4, with the river's committed water rings, course and widths. Run from two bundles: the tree's, and one whose
// `widthProfile` carries ease.js (patch.py).
import { appendFileSync } from 'node:fs';
import { baseArena, run } from 'TREE/packages/layout/src/index.ts';
import { stageText } from 'TREE/packages/kernel/src/index.ts';
import { spikeRegistry } from 'TREE/bench/src/site/compose.ts';
import { GROUND_KEY } from 'TREE/packages/site/src/terrain/heightfield.ts';
import { fixtureNamed } from 'TREE/bench/src/site/fixtures.ts';
const [f, c, seedList, upto, out] = process.argv.slice(2);
const fx = fixtureNamed(f)!;
class Stop extends Error {}
for (const seed of seedList.split(',')) {
  const cap: any = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() };
  const registry: any = spikeRegistry({ config: c as 'default' | 'coarse' }, cap);
  const product = registry.products.get('base');
  const seen: any = {}; let geo: any = null; let last = '';
  product.stages.splice(0, product.stages.length, ...product.stages.map((s: any) => Object.freeze({ ...s, run(input: any, ctx: unknown) {
    const name = stageText(s.id);
    if (last === upto && name !== last) throw new Stop();
    const r = s.run(input, ctx); last = name;
    seen[name] = { ok: (seen[name]?.ok ?? true) && r.ok, ...(r.ok ? {} : { code: r.code, detail: String(r.detail).slice(0, 400) }) };
    if (name === 'S1' && r.ok && r.value?.water !== undefined && (ctx as any)?.kernel !== undefined) {
      const k = (ctx as any).kernel;
      const rep = r.value.report ?? r.value.s1?.report; if (rep) seen.S1.report = { dropped: rep.dropped, fallbacks: rep.fallbacks, retried: rep.retried };
      geo = r.value.water.bodies.map((b: any) => {
        let rings: any = null;
        for (const q of [GROUND_KEY]) { try { const p = k.plat(q); const v = k.resolve(b.face, q); if (v.view !== 'faces') continue;
          rings = v.faces.map((fc: number) => { const L = p.faces[v.level]; const h0 = L.outer[fc]; const ring: number[][] = []; let h = h0; do { const o = p.halfEdges.origin[h]; ring.push([p.vertices.x[o], p.vertices.y[o]]); h = p.halfEdges.next[h]; } while (h !== h0 && ring.length < 1e6); return ring; }); } catch (e) { rings = String(e); } }
        return { id: b.id, rings, course: b.course.map((q: any) => [q.x, q.y]), w: Array.from(b.widthProfile) };
      });
    }
    return r;
  } })));
  const bp: any = c === 'coarse' ? { ...fx.blueprint, river: 'coarse' } : fx.blueprint;
  let note = ''; let bugs: any = null;
  try { const o: any = run(registry, { ...bp, seed: Number(seed) }, { kind: 'all' }, { arenas: () => [baseArena(bp)] }); bugs = o.report.bugs; } catch (e) { note = e instanceof Stop ? `stopped after ${upto}` : `threw ${String(e).slice(0, 300)}`; }
  appendFileSync(out, JSON.stringify({ id: `${f} ${c} ${seed}`, upto, seen, note, bugs, geo }) + '\n');
}
