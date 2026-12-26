import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { ins } from './shapeOracle.js';
import { tx, snapshot } from './support.js';
import { replay } from './zzlib.js';
it('extract', () => {
  const out: unknown[] = [];
  for (const key of (process.env.ZZ_KEYS as string).split(';')) {
    const [seed, prop, n, way] = key.split('/');
    const log: unknown[] = [];
    let hit = false;
    replay(prop, Number(seed), Number(n), (p, s) => {
      if (hit) return;
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      log.push({ level: s.level, cls: s.cls, closed: s.closed, points: s.points, ...(s.pinned === undefined ? {} : { pinned: s.pinned }), entity: s.entity });
      const t = tx(p, s.level);
      const r = ins(t, s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      if (s.entity === way) { hit = true; out.push({ key, log, ok: r.ok, code: r.ok ? 'ok' : `${r.code} ${r.detail}`, warnings: r.ok ? r.warnings : [], placed: r.ok ? r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]) : [], work: t.work.total, digests: snapshot(p).digests }); }
    });
  }
  writeFileSync(process.env.ZZ_OUT as string, JSON.stringify(out));
}, 600_000);
