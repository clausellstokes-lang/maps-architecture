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
    let rows = 0; for (let v = 0; v < p.slots.vertex.top; v++) if (A.isVertexLive(p, v)) rows += A.rowsOn(p, 'vertex', v).filter((r) => A.roleInfo(p.roles.kind[r]).name === 'shape').length;
    // the band of the bound: a flagged vertex 0.71 to 1.42 cm off the segment of its two neighbours on a run it may have split, no row of that entity
    const band = []; let flagged = 0, pairs = 0; const X = p.vertices.x, Y = p.vertices.y, O = p.halfEdges.origin, Lv = p.halfEdges.level;
    for (let v = 0; v < p.slots.vertex.top; v++) { if (!A.isVertexLive(p, v) || !(p.vertices.flags[v] & 4)) continue; flagged++;
      const hs = A.outgoing(p, v), en = (h) => A.rowsOn(p, 'edge', h).filter((r) => p.roles.level[r] === Lv[h >> 1]).map((r) => p.roles.entity[r]);
      const own = A.rowsOn(p, 'vertex', v).filter((r) => A.roleInfo(p.roles.kind[r]).name === 'shape').map((r) => p.roles.entity[r]);
      for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) { if (Lv[hs[i] >> 1] !== Lv[hs[j] >> 1]) continue;
        for (const e of new Set(en(hs[i]))) { if (!en(hs[j]).includes(e) || hs.filter((h) => A.rowsOn(p, 'edge', h).some((r) => p.roles.entity[r] === e)).length !== 2) continue; pairs++;
          const a = O[hs[i] ^ 1], b = O[hs[j] ^ 1], dx = X[b] - X[a], dy = Y[b] - Y[a], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((X[v] - X[a]) * dx + (Y[v] - Y[a]) * dy) / l)) : 0, d = Math.hypot(X[v] - X[a] - t * dx, Y[v] - Y[a] - t * dy);
          if (!own.includes(e) && d > 0.71 && d <= 1.42) band.push([X[v], Y[v], A.idOf(p, e), +d.toFixed(2)]); } } }
    const pr = S.allProblems(p).length;
    const crossing = own.filter((o) => o.through > 0);
    console.log(JSON.stringify({ rule: process.env.Q181_RULE, fixture, config, seed, name, digests: [0,1,2,3,4].map((l) => D.recomputeLevelDigest(p, l).map((w) => (w >>> 0).toString(16)).join('').slice(0, 10)), masked: createHash('sha256').update(masked.join('\n')).digest('hex').slice(0, 12), flags: flags.length, rows, flagged, pairs, band: band.length, bandSample: band.slice(0, 6), problems: pr, ownNoRow: own.length, ownAtCrossing: crossing.length, ownAtCrossingStraight: crossing.filter((o) => o.straight).length, sample: crossing.filter((o) => o.straight).slice(0, 3), ms: Date.now() - t0 }));
  }
}
