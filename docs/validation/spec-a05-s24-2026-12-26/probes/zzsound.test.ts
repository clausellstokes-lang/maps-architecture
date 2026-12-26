// PROBE (child HR): the certificate asked of every chain BEFORE its insertion, on fresh cases, for ZS_MS milliseconds: a cut on a chain that
// commits is unsound. Refused chains are tallied certified / open. Chains of more than 40 points are left to the long run.
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { ins } from './shapeOracle.js';
import { countedRefusal } from './caps.js';
import { certifyChain, cutText } from './certifyChain.js';
import { tx } from './support.js';
import { replay } from './zzlib.js';
it('sound', () => {
  const until = Date.now() + Number(process.env.ZS_MS ?? 50000);
  const max = Number(process.env.ZS_MAX ?? 40);
  let n = { cases: 0, commits: 0, refused: 0, certified: 0, other: 0, skipped: 0 };
  const bad: string[] = [];
  for (let i = Number(process.env.ZS_FROM ?? 0); Date.now() < until; i++) for (const prop of (process.env.ZS_PROPS ?? 'constructive,mandatory,random,fidelity').split(',')) {
    n.cases += 1;
    replay(prop, Number(process.env.ZS_SEED), i, (p, s) => {
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      const skip = s.points.length > max || s.points.some((q) => !Number.isFinite(q[0]) || Math.abs(q[0]) > 1e5 || !Number.isFinite(q[1]) || Math.abs(q[1]) > 1e5);
      const cut = skip ? null : certifyChain(p, s.level, s.cls, s.points, o);
      const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      if (skip) { n.skipped += 1; return; }
      if (r.ok) { n.commits += 1; if (cut !== null) bad.push(`${process.env.ZS_SEED}/${prop}/${i}/${s.entity} ${cutText(cut).slice(0, 300)}`); }
      else if (countedRefusal(r.code, r.detail)) { n.refused += 1; if (cut !== null) n.certified += 1; }
      else n.other += 1;
    });
  }
  appendFileSync(process.env.ZZ_OUT as string, `${JSON.stringify({ seed: process.env.ZS_SEED, ...n, bad })}\n`);
}, 3_600_000);
