import { createHash as _h } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const W = process.cwd();
const A = await import(`${W}/packages/kernel/src/arena/index.ts`);
const I = await import(`${W}/packages/kernel/src/invariants/index.ts`);
const { deriveSpike } = await import(`${W}/bench/src/site/compose.ts`);
const { fixtureNamed } = await import(`${W}/bench/src/site/fixtures.ts`);
A.setDebugAssertions(false);
const [out, fixture, config, ...seeds] = process.argv.slice(2);
const createHash = _h;
const S = await import(`${W}/packages/kernel/test/tx/support.ts`);
const D = await import(`${W}/packages/kernel/src/digest/index.ts`);
const FUSION = config !== 'default';
const derive = FUSION ? (await import(`${W}/bench/src/fusion/runs.ts`)).derive : null;
for (const seed of seeds.map(Number)) {
  globalThis.__own = new Map(); globalThis.__finer = {}; const t0 = Date.now();
  const d = FUSION ? derive(config, seed) : deriveSpike(fixtureNamed(fixture), seed, config, 'city');
  for (const [name, p] of d.model.plats) {
    const lines = S.contentPrint(p).split('\n');
    const own = [];
    for (const o of globalThis.__own.values()) { let v = -1; for (let i = 0; i < p.slots.vertex.top; i++) if (A.isVertexLive(p, i) && p.vertices.x[i] === o.x && p.vertices.y[i] === o.y) { v = i; break; }
      if (v < 0) continue; const on = A.outgoing(p, v).filter((h) => A.rowsOn(p, 'edge', h).some((r) => A.idOf(p, p.roles.entity[r]) === o.ent)).length; if (on === 2) own.push({ ...o, deg: A.outgoing(p, v).length }); }
    const masked = lines.map((l) => l.replace(/ f(\d+) \[/, (m, f) => ` f${f & ~4} [`));
    const flags = lines.filter((l) => l.startsWith('v ') && / f(\d+) \[/.test(l) && (Number(/ f(\d+) \[/.exec(l)[1]) & 4)).map((l) => l.split(' ')[1]);
    writeFileSync(`${out}-${name.replace('/', '_')}-${seed}.txt`, masked.join('\n')); writeFileSync(`${out}-${name.replace('/', '_')}-${seed}.flags`, flags.join('\n'));
    const crossing = own.filter((o) => o.through > 0);
    console.log(JSON.stringify({ rule: process.env.Q181_RULE, fixture, config, seed, name, digests: [0,1,2,3,4].map((l) => D.recomputeLevelDigest(p, l).map((w) => (w >>> 0).toString(16)).join('').slice(0, 10)), masked: createHash('sha256').update(masked.join('\n')).digest('hex').slice(0, 12), flags: flags.length, ownNoRow: own.length, ownAtCrossing: crossing.length, ownAtCrossingStraight: crossing.filter((o) => o.straight).length, sample: crossing.filter((o) => o.straight).slice(0, 3), ms: Date.now() - t0 }));
  }
}
