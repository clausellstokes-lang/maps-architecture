// M0-a-06, hardening round S10 (checks/M0-a-06-notes.md 'Hardening round S10'; C-0538): what a batch says of its face
// records. Line 5 (Q95; amendment ab item 1003): the commit record lists every record a batch re-parented — by the
// insertion's re-walk (§3.6 step 5) or by the re-levelling's face pass. Line 4 (Q78; item 1004; C-0371 (2)): between two
// ops of a batch, committed op or refused, each level's live records own disjoint rings, so `faceNeighbours` reads one
// record per region there — stated for the writers the fuzz families call: insertChain, removeEdges by ChainRef and by
// StretchRef, retypeEdges' rekey, clearFiner and setOwner.
import { afterAll, describe, expect, it } from 'vitest';
import { compareFaces, faceKey, faceWalk, internId, isFaceLive, setFaceOwner, type FaceId, type HalfEdgeId, type Plat } from '../../src/arena/index.js';
import { faceNeighbours } from '../../src/geom/index.js';
import { insertChain } from '../../src/insert/index.js';
import { ok } from '../../src/num/index.js';
import { removeEdges, setOwner, tx, type CommitRecord } from '../../src/tx/index.js';
import { openTx } from '../../src/tx/state.js';
import type { Level } from '../../src/types/index.js';
import { faceAt } from '../faces/support.js';
import { ALONG_MIX, DEFAULT_MIX, randomBatch, rng, type Live, type Mix } from './fuzzgen.js';
import { commit, framed, healthy, pt, spec } from './support.js';

const LEVELS: readonly Level[] = [0, 1, 2, 3, 4];

/** A record's canonical face key as text. */
function keyText(p: Plat, level: Level, f: FaceId): string {
  return faceKey(p, level, f).map((v) => `${p.vertices.x[v]},${p.vertices.y[v]}`).join('|');
}

/**
 * Every live record of L1 – L4, by level and slot → its parent record. A parent is the record, not its key: one that keeps
 * its slot while its own rings change is itself listed, and its children are not dirty (the insertion's re-walk says the
 * same of the part that keeps the record, insert/rewalk.ts `reparent`: "its parent is unchanged, so it is not dirty").
 */
function parents(p: Plat): Map<string, FaceId> {
  const out = new Map<string, FaceId>();
  for (const l of LEVELS.slice(1)) {
    for (let f = 0; f < p.slots.face[l].top; f++) if (isFaceLive(p, l, f)) out.set(`${l}:${f}`, p.faces[l].parent[f]);
  }
  return out;
}

/** The records live before and after whose parent record changed and which the commit record lists neither changed nor created. */
function unlisted(p: Plat, before: ReadonlyMap<string, FaceId>, rec: CommitRecord): string[] {
  const out: string[] = [];
  const after = parents(p);
  for (const [k, was] of before) {
    const now = after.get(k);
    if (now === undefined || now === was) continue;
    const [l, f] = k.split(':').map(Number);
    const d = rec.faces.find((x) => x.level === l);
    if (d === undefined || !(d.changed.includes(f) || d.created.includes(f))) out.push(`L${l} record ${keyText(p, l as Level, f)}: parent ${was} → ${now}`);
  }
  return out;
}

/** Re-parented records the sequences below listed (the family reaches the case). */
let reparented = 0;

function listedRun(seed: number, steps: number, mix: Mix): void {
  const r = rng(seed);
  const p = framed();
  const live: Live = { ways: [], kerbs: [], next: 0 };
  for (let step = 0; step < steps; step++) {
    const before = parents(p);
    const saved: Live = { ways: live.ways.slice(), kerbs: live.kerbs.slice(), next: live.next };
    const b = randomBatch(p, live, r, mix);
    const res = tx(p, spec(b.level, { rederivesFrom: 0 as never }), b.fn);
    if (!res.ok) {
      live.ways = saved.ways;
      live.kerbs = saved.kerbs;
      continue;
    }
    if (res.value.record === null) continue;
    expect(unlisted(p, before, res.value.record), `seed ${seed} step ${step} (${b.kind}, L${b.level})`).toEqual([]);
    for (const [k, now] of parents(p)) if (before.has(k) && before.get(k) !== now) reparented++;
  }
}

/** M0-d-04's fuzz sequences: test/digest/levelDigest.test.ts's `oracleRun` calls, the same seeds, steps and mixes. */
const HEAVY: Mix = { way: 0.25, lane: 0.5 };
const DIGEST_RUNS: readonly (readonly [string, number, number, Mix])[] = [
  ['B-1: step 11, an L1 stretch (rekeyed) that frees an L1 record beside its L2 children', 44_509_828, 12, DEFAULT_MIX],
  ...Array.from({ length: 16 }, (_, i) => [`default ${i + 1}`, (i + 1) * 7919, 14, DEFAULT_MIX] as const),
  ...Array.from({ length: 12 }, (_, i) => [`along ${i + 1}`, (i + 1) * 15_485_863, 16, ALONG_MIX] as const),
  ...[10, 30, 38, 51, 81].map((s) => [`removals ${s}`, s * 7919, 30, DEFAULT_MIX] as const),
  ...[286, 418, 649, 1072].map((s) => [`regression ${s}`, s * 7919, 20, DEFAULT_MIX] as const),
  ['regression 5413', 5413 * 7919, 30, HEAVY],
];

describe('S10 line 5 (Q95): the commit record lists every record the batch re-parented', () => {
  for (const [name, seed, steps, mix] of DIGEST_RUNS) it(`M0-d-04's sequence ${name}`, () => listedRun(seed, steps, mix), 120_000);

  it('the sequences re-parent records', () => {
    expect(reparented).toBeGreaterThan(0);
  });

  it('exactly those: a street between two blocks removed, the freed block\'s lots listed, the kept block\'s own not', () => {
    const p = framed();
    commit(p, 1, (o) => insertChain(o, [pt(0, 2000), pt(4000, 2000)], [{ role: 'way', entity: 'way:1' }], 'mandatory'));
    const lot = (x: number, y: number, entity: string): void => {
      const ring = [pt(x, y), pt(x + 600, y), pt(x + 600, y + 600), pt(x, y + 600)];
      commit(p, 2, (o) => insertChain(o, ring, [{ role: 'invisible', entity }], 'mandatory', { closed: true }));
    };
    for (const [x, y, e] of [[500, 500, 'a'], [2500, 500, 'b'], [500, 2700, 'c'], [2500, 2700, 'd']] as const) lot(x, y, e);
    healthy(p);
    const lots = ([[800, 800], [2800, 800], [800, 3000], [2800, 3000]] as const).map(([x, y]) => faceAt(p, 2, x, y));
    const was = lots.map((f) => p.faces[2].parent[f]);
    const before = parents(p);
    const rec = commit(p, 1, (o) => removeEdges(o, { role: 'way', entity: 'way:1' })).record as CommitRecord;
    healthy(p);
    const moved = lots.filter((f, i) => p.faces[2].parent[f] !== was[i]);
    const stayed = lots.filter((f, i) => p.faces[2].parent[f] === was[i]);
    expect([moved.length, stayed.length]).toEqual([2, 2]);
    const l2 = rec.faces.find((d) => d.level === 2);
    expect(moved.every((f) => l2?.changed.includes(f))).toBe(true);
    expect(stayed.filter((f) => l2?.changed.includes(f))).toEqual([]);
    expect(unlisted(p, before, rec)).toEqual([]);
  });
});

describe('S11 line 5 (N-s9c-4): the record reads a changed face\'s owner as it was before the batch', () => {
  it('a face re-owned through the arena, named as changed and its old owner logged by no writer: the record lists both', () => {
    const p = framed();
    let f = 0;
    while (!isFaceLive(p, 0, f)) f++;
    commit(p, 0, (o) => setOwner(o, [f], 'terrain:old'));
    const c = commit(p, 0, (o) => {
      setFaceOwner(p, 0, f, internId(p.handles, 'terrain:new'));
      openTx(o).log.faces[0].changed.push(f);
      return ok(null);
    });
    expect(c.record?.owners).toEqual(['terrain:new', 'terrain:old']);
  });
});

describe('S10 line 4 (Q78): between two ops of a batch each level\'s live records own disjoint rings', () => {
  const seen = { ops: 0, refused: 0, between: 0 };

  /** Every live record's rings walked: no half-edge on two; each record's neighbours, read from that fresh map. */
  function rings(p: Plat, where: string): void {
    for (const l of LEVELS) {
      const on = new Map<HalfEdgeId, FaceId>();
      const faces: FaceId[] = [];
      const twice: string[] = [];
      for (let f = 0; f < p.slots.face[l].top; f++) {
        if (!isFaceLive(p, l, f)) continue;
        faces.push(f);
        for (const ring of faceWalk(p, l, f)) {
          for (const h of ring) {
            const g = on.get(h);
            if (g !== undefined && g !== f) twice.push(`L${l} half-edge ${h}: records ${g} and ${f}`);
            on.set(h, f);
          }
        }
      }
      expect(twice, where).toEqual([]);
      for (const f of faces) {
        const near = new Set<FaceId>();
        for (const ring of faceWalk(p, l, f)) for (const h of ring) if (on.has(h ^ 1)) near.add(on.get(h ^ 1) as FaceId);
        near.delete(f);
        expect(faceNeighbours(p, p.key, f, l).faces, `${where}: L${l} record ${f}'s neighbours`).toEqual([...near].sort((a, b) => compareFaces(p, l, a, b)));
      }
    }
  }

  function ringRun(seed: number, steps: number, mix: Mix): void {
    const r = rng(seed);
    const p = framed();
    const live: Live = { ways: [], kerbs: [], next: 0 };
    for (let step = 0; step < steps; step++) {
      // The kept maps filled on the committed arena, so the queries inside the batch meet them.
      rings(p, `seed ${seed} before step ${step}`);
      const saved: Live = { ways: live.ways.slice(), kerbs: live.kerbs.slice(), next: live.next };
      const between = (): void => {
        seen.between++;
        rings(p, `seed ${seed} step ${step}, after the rekey`);
      };
      const b = randomBatch(p, live, r, mix, between);
      const res = tx(p, spec(b.level, { rederivesFrom: 0 as never }), (o) => {
        const x = b.fn(o);
        seen.ops++;
        if (!x.ok) seen.refused++;
        rings(p, `seed ${seed} step ${step} (${b.kind}, L${b.level}, ${x.ok ? 'ok' : x.code})`);
        return x;
      });
      if (!res.ok) {
        live.ways = saved.ways;
        live.kerbs = saved.kerbs;
      }
    }
  }

  // The tx folder's own sequences (fuzz.test.ts): both mixes' seeds and the wide runs' regressions.
  for (let seed = 1; seed <= 24; seed++) it(`default ${seed}`, () => ringRun(seed * 7919, 14, DEFAULT_MIX), 120_000);
  for (let seed = 1; seed <= 24; seed++) it(`along ${seed}`, () => ringRun(seed * 104_729, 16, ALONG_MIX), 120_000);
  const ALONG_HEAVY: Mix = { way: 0.2, lane: 0.3, along: 0.25 };
  for (const [seed, mult, steps, mix] of [
    [286, 7919, 20, DEFAULT_MIX], [418, 7919, 20, DEFAULT_MIX], [649, 7919, 20, DEFAULT_MIX], [1072, 7919, 20, DEFAULT_MIX], [5413, 7919, 30, HEAVY], [5606, 7919, 30, HEAVY],
    [51, 15_485_863, 20, DEFAULT_MIX], [93, 15_485_863, 20, ALONG_MIX], [52, 15_485_863, 20, ALONG_HEAVY], [106, 15_485_863, 20, ALONG_HEAVY],
  ] as const) it(`regression ${seed} × ${mult}`, () => ringRun(seed * mult, steps, mix), 120_000);

  it('the sequences read committed ops, refused ones and the state between two ops', () => {
    expect(seen.ops - seen.refused).toBeGreaterThan(0);
    expect(seen.refused).toBeGreaterThan(0);
    expect(seen.between).toBeGreaterThan(0);
  });

  afterAll(() => console.log(`S10 line 4: ops ${seen.ops}, refused ${seen.refused}, between two ops ${seen.between}`));
});
