import { appendFileSync } from 'node:fs';
import { stageText, checkStageEnd, resolve } from '@plat/kernel';
import { baseArena, createRegistry, registerBase, run } from '@plat/layout';
import { fixtureBlueprint } from 'PLAT/bench/src/fusion/runs.ts';
import { fixtureNamed, sized } from 'PLAT/bench/src/site/fixtures.ts';
const [out, last, ...towns] = process.argv.slice(2); const G = globalThis as any;
const r2 = (x: number): number => +x.toFixed(2);
for (const spec of towns) {
  const [kind, seedS, size = 'city'] = spec.split(':'); const seed = Number(seedS), t = size === 'test';
  const registry = createRegistry(); registerBase(registry); const product = registry.products.get('base') as any;
  const LIST = ['S1', 'S3', 'S4', 'S5', 'S6', 'S8'], keep = LIST.slice(0, LIST.indexOf(last) + 1);
  product.stages.splice(0, product.stages.length, ...product.stages.map((s: any) => keep.includes(stageText(s.id)) ? s : { ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }));
  const bp: any = kind === 'integrated' || kind === 'river' ? fixtureBlueprint({ ...(t ? { frameHa: 900, walledHa: 30 } : {}), ...(kind === 'river' ? { river: true } : {}) }) : sized(fixtureNamed(kind)!.blueprint, t ? 'test' : 'city');
  const row: any = { town: spec, arms: [], st: {} }; G.__arms = (d: string) => row.arms.push(d); G.__armMs = undefined;
  G.__rows = (h: any) => {
    const stage = performance.now() - G.__t0; let a = performance.now(); const rows = h.stageEndRows(h.arenas, h.all.values()); const ms = performance.now() - a;
    a = performance.now(); const sr = h.storedRefs(h.all.values()); const walk = performance.now() - a;
    a = performance.now(); checkStageEnd(h.arenas[0]); const bare = performance.now() - a; const p = h.arenas[0];
    const s: any = { stage: r2(stage), ms: r2(ms), walk: r2(walk), bare: r2(bare), refs: sr.refs.length, live: sr.live.size, pending: sr.refs.filter((r: any) => 'owner' in r && p.slots.face[r.level].live === 0).length, faces: p.slots.face.map((x: any) => x.live), subjects: rows[0].subjects, bad: rows.flatMap((r: any) => r.problems).slice(0, 6), nbad: rows.reduce((n: number, r: any) => n + r.problems.length, 0) };
    if (G.__armMs !== undefined) { s.armMs = r2(G.__armMs); G.__armMs = undefined; }
    const inf: any = h.name === 'S8' ? h.all.get('infill') : undefined; const js: any = inf?.junctions ?? h.all.get('junctions'), ws: any = inf === undefined ? h.all.get('ways') : [...h.all.get('ways'), ...h.all.get('lanes')];
    if (js !== undefined) { // the oracle: each arm's whole chain resolved, its vertices listed
      const O = p.halfEdges.origin, m = new Map<string, Set<number>>(); for (const w of ws) { const c = new Set<number>(); const r: any = resolve(p, w.spine, p.key); for (const u of r.runs) for (const e of u) { c.add(O[e]); c.add(O[e ^ 1]); } m.set(w.id, c); }
      const bad: string[] = []; let arms = 0; const kinds: any = {}; for (const j of js) { kinds[j.kind] = (kinds[j.kind] ?? 0) + 1; const v: any = resolve(p, j.vertex, p.key); for (const w of j.arms) { arms++; if (v.vertices.length !== 1 || !m.get(w)?.has(v.vertices[0])) bad.push(`${j.id}(${j.kind}) ${w}`); } } s.junctions = js.length; s.narms = arms; s.oracle = bad; s.kinds = kinds;
    }
    row.st[h.name] = s; return rows;
  };
  try { const o: any = run(registry, { ...bp, seed } as any, { kind: 'all' } as any, { arenas: () => [baseArena(bp)] } as any); row.bugs = o.report.bugs.map((b: any) => b.stage + ':' + b.cls); row.refusals = [...o.model.refusals].map((x: any) => [x[0], x[1].code, x[1].detail.slice(0, 300)]); const hx = (h: any) => [...h].map((x: any) => (x >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 16); row.roots = Object.fromEntries([...o.model.stageRoots].map(([k, v]: any) => [k, hx(v)])); row.lines = Object.fromEntries(o.report.stages.map((s: any) => [s.name, s.invariants.map((i: any) => `${i.name}:${i.pass}:${i.count}`)])); const pr = o.model.data.get('s5')?.prune; if (pr) row.pruned = pr.map((x: any) => Object.fromEntries(Object.entries(x).filter(([, v]) => typeof v === 'number' || Array.isArray(v)).map(([k, v]: any) => [k, Array.isArray(v) ? v.length : v]))); }
  catch (e) { row.fail = String((e as Error).stack).slice(0, 600); }
  appendFileSync(out, JSON.stringify(row) + '\n');
}
