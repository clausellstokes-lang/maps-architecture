import { readFileSync } from 'node:fs';
export async function kernelAt(dir) {
  const b = `${dir}/`;
  const [sk, en, co, pr, va] = await Promise.all(['skeleton', 'engine', 'coalesce', 'prepare', 'validate'].map((m) => import(`${b}${m}.ts`)));
  return { ...sk, ...en, ...co, ...pr, ...va };
}
export const SRC = '/home/user/maps-scratch/spec-wt/plat/packages/kernel/src/skeleton-head';
export const toPts = (face) => face.map((r) => r.map(([x, y]) => ({ x, y })));
export function* facesOf(files) {
  for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) {
    if (l === '') continue;
    const r = JSON.parse(l);
    let i = 0;
    for (const face of r.faces) { yield { id: `${r.id}#${i}`, rings: toPts(face) }; i += 1; }
  }
}
/** Each reading's own outcome (every reading run whatever the earlier ones gave). */
export function readings(K, rings, use = 'spine', names = ['strict', 'tolerant', 'coalescing'], hooksOf = () => ({})) {
  const prep = K.prepareRings(rings, use);
  if (!prep.ok) return { refusal: prep.refusal };
  const { rings: clean, n, r } = prep.value;
  let ox = Infinity, oy = Infinity;
  for (const q of clean) for (const p of q) { ox = Math.min(ox, p.x); oy = Math.min(oy, p.y); }
  const xs = Float64Array.from(clean.flat().map((p) => p.x - ox)), ys = Float64Array.from(clean.flat().map((p) => p.y - oy));
  const ringStart = Int32Array.from([0, ...clean.reduce((a, q) => { a.push((a.at(-1) ?? 0) + q.length); return a; }, [])]);
  const input = { xs, ys, ringStart };
  const L = K.buildLines(input);
  const limit = K.skeletonEventLimit(n, r);
  const out = {};
  for (const name of names) {
    const run = K.runEngine(input, limit, hooksOf(name), name);
    const graphOf = (g) => ({ kind: 'skeleton', use, rings: clean, edges: prep.value.edges, nodes: g.nodes.map((q, j) => ({ x: q.x + ox, y: q.y + oy, t: j < n ? 0 : q.t })), arcs: g.arcs, faces: [], events: run.events });
    const raw = { nodes: run.nodes, arcs: run.arcs };
    const merged = run.status === 'ok' ? K.coalesce(raw, n, L) : null;
    const v = (merged === null ? [raw] : [merged, raw]).map((g) => K.validateSkeleton(graphOf(g)));
    const good = v.some((x) => x.ok) && run.status === 'ok';
    out[name] = { ok: good, status: run.status, events: run.events, check: good ? null : `${v[0].check}: ${v[0].detail}`, rawCheck: v.at(-1).ok ? 'ok' : `${v.at(-1).check}: ${v.at(-1).detail}`, run, input, L, ox, oy, n, r, limit, prep: prep.value, graphOf };
  }
  return out;
}
