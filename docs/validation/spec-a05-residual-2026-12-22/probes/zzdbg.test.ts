import { readFileSync, writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { certify, type Dump } from './zzengine.js';
describe('zz dbg', () => {
  it('certifies one segment from a dump', () => {
    const key = process.env.ZZ_KEY ?? '';
    const seg = JSON.parse(process.env.ZZ_SEG ?? '[]') as [[number, number], [number, number]];
    for (const l of readFileSync(process.env.ZZ_IN ?? '', 'utf8').split('\n')) {
      if (l === '') continue;
      const r = JSON.parse(l) as { seed: number; property: string; case: number; step: { entity: string; level: number }; arena: Dump };
      if (`${r.seed}/${r.property}/${r.case}/${r.step.entity}` !== key) continue;
      const V = r.arena.verts;
      const arena: Dump = { verts: V, edges: r.arena.edges, faces: r.arena.faces.map((lv) => lv.map((rec) => rec.map((ring) => ring.flatMap((v) => [V[v][0], V[v][1]])))) };
      const m = JSON.parse(process.env.ZZ_MAP ?? '[0,0,0,0]') as number[];
      const mp = { x0: m[0], y0: m[1], x1: m[2], y1: m[3], out: [] as string[] };
      (globalThis as { __zzMap?: unknown }).__zzMap = mp;
      const c = certify(arena, r.step.level, seg[0], seg[1]);
      (c as unknown as { map: string[] }).map = mp.out;
      writeFileSync(process.env.ZZ_OUT ?? '/tmp/zzdbg.json', JSON.stringify(c));
    }
  });
});
