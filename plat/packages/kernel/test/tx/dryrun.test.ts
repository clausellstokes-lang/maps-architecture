// M0-a-06, hardening round S11, line 2 (Q135): the dry run — a batch opened, its callback run, everything undone, what the
// callback returned given back — in the module (`dryRun`, tx/tx.ts, read by path) and on the façade (`Kernel.dryRun`). The
// arena is as a rejected batch leaves it, bit for bit; no commit row runs, no record is made and no listener is called; a
// throw is undone and rethrown; and, since the version does not move, every stamped value read inside it on its arena is
// stamped dead, whoever returned it (a writer, or a service of the kernel while the run is open).
import { describe, expect, it } from 'vitest';
import type { FaceId, HalfEdgeId, Plat } from '../../src/arena/index.js';
import { bandClosings } from '../../src/arr/bandUnion.js';
import { kerbCensus } from '../../src/arr/kerb.js';
import type { Kernel, LevelView } from '../../src/facade/index.js';
import { insertChain, splitThrough } from '../../src/insert/index.js';
import { err, ok, type KernelResult } from '../../src/num/index.js';
import { restoreGeneration, setOwner, tx, type Overlay } from '../../src/tx/index.js';
import { dryRun } from '../../src/tx/tx.js';
import type { Invariant, PlatKey } from '../../src/types/index.js';
import { emptyOn, GROUND, kernelOver, RAISED } from '../facade/support.js';
import { faceAt } from '../faces/support.js';
import { between, bits, commit, framed, healthy, must, pt, spec, state } from './support.js';

const WAY = { role: 'way', entity: 'way:1' } as const;

/** The frame with way:1 across it along y = 2000. */
function wayArena(): Plat {
  const p = framed();
  commit(p, 1, (o) => insertChain(o, [pt(0, 2000), pt(4000, 2000)], [WAY], 'mandatory'));
  return p;
}

/** The same on the arena keyed RAISED. */
function raisedArena(): Plat {
  const q = emptyOn(RAISED);
  const lay = (level: 0 | 1, fn: (o: Overlay) => KernelResult<unknown>): void => void commit(q, level, fn, { key: RAISED });
  lay(0, (o) => insertChain(o, [pt(0, 0), pt(4000, 0), pt(4000, 4000), pt(0, 4000)], [{ role: 'margin', entity: 'terrain:1' }], 'mandatory', { closed: true }));
  lay(1, (o) => insertChain(o, [pt(0, 2000), pt(4000, 2000)], [WAY], 'mandatory'));
  return q;
}

/** Two splits of way:1's edge, the second on the piece the first made; their points as "x,y". */
function twoSplits(p: Plat) {
  return (o: Overlay): KernelResult<string[]> => {
    const a = must(splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000)));
    const b = must(splitThrough(o, between(p, [1000, 2000], [4000, 2000]), pt(2500, 2000)));
    return ok([a, b].map((v) => `${p.vertices.x[v]},${p.vertices.y[v]}`));
  };
}

const DEAD = /a stale slot: stamped at version -1/;

describe('S11 line 2: a dry run undoes everything and returns what its callback returned', () => {
  it('P1: two splits of one edge in sequence: their points back, the arena bit for bit as before and as after a rejected batch', () => {
    const p = wayArena();
    const twin = wayArena();
    // a kerb read and a band before it, so that the two records kept beside the arena hold something
    for (const q of [p, twin]) {
      const k = kernelOver([q]);
      k.tx(spec(1), () => { must(k.geom.kerb(faceAt(q, 1, 1000, 1000))); return err('E_INVARIANT', 'read only'); });
    }
    const beside = (): unknown[] => [restoreGeneration(p), JSON.stringify(kerbCensus(p)), JSON.stringify(bandClosings(p))];
    const was = beside();
    expect(kerbCensus(p)).not.toBeNull();
    const before = bits(p);
    let commits = 0;
    const env = { onCommit: () => void commits++ };
    const r = dryRun(p, spec(1), twoSplits(p), env);
    expect(r).toEqual({ ok: true, value: ['1000,2000', '2500,2000'], warnings: [] });
    expect(bits(p)).toBe(before);
    const rejected = tx(twin, spec(1), (o) => { must(twoSplits(twin)(o)); return err('E_INVARIANT', 'a plan'); }, env);
    expect(rejected.ok).toBe(false);
    expect(bits(p)).toBe(bits(twin));
    expect(beside()).toEqual(was);
    expect(commits).toBe(0);
    // the next committed split takes the same slot on both
    const next = [p, twin].map((q) => commit(q, 1, (o) => splitThrough(o, between(q, [0, 2000], [4000, 2000]), pt(1500, 2000))).value);
    expect(next[0]).toBe(next[1]);
    expect(bits(p)).toBe(bits(twin));
    healthy(p);
  });

  it('the callback\'s own result object comes back, a refusal with all it carries; a batch opens after it', () => {
    const p = wayArena();
    const mine = { ok: false as const, code: 'E_NO_PATH' as const, detail: 'no way through', partial: 7 };
    const before = bits(p);
    expect(dryRun(p, spec(1), (o) => { must(twoSplits(p)(o)); return mine; })).toBe(mine);
    expect(bits(p)).toBe(before);
    commit(p, 1, twoSplits(p));
    healthy(p);
  });

  it('P3: over its work limit it returns E_WORK_LIMIT though the callback returned ok, the arena undone', () => {
    // At limit 0 the split is refused by its own charge; the callback reads that and still returns ok.
    const p = wayArena();
    const before = bits(p);
    const split = (o: Overlay): KernelResult<string> => { splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000)); return ok('planned'); };
    expect(dryRun(p, spec(1, { workLimit: 0 }), split)).toEqual({ ok: false, code: 'E_WORK_LIMIT', detail: 'the dry run exceeded its work limit' });
    expect(bits(p)).toBe(before);
    expect(dryRun(p, spec(1), split)).toEqual({ ok: true, value: 'planned', warnings: [] });
    // a writer that names its counter dooms the batch: the refusal names the counter, as tx's does
    const f = faceAt(p, 1, 1000, 1000);
    const own = dryRun(p, spec(1, { workLimit: 0 }), (o) => { setOwner(o, [f], 'block:1'); return ok(null); });
    expect(own).toEqual({ ok: false, code: 'E_WORK_LIMIT', detail: 'tx.facesWalked' });
    expect(bits(p)).toBe(before);
  });

  it('P4 (a): a spec with ops, and one with an expect entry, are programming errors', () => {
    const p = wayArena();
    const before = bits(p);
    const op = { kind: 'setOwner' as const, lineage: [1, 0] as [number, number], index: 0, apply: () => ok(null) };
    const floor: Invariant = { name: 'floor', scope: 'batch', class: 'hard', kind: 'classFloor', faceClass: 'block' };
    expect(() => dryRun(p, spec(1, { ops: [op] }), () => ok(1))).toThrow('tx: a dry run runs its callback alone: its spec carries no ops');
    expect(() => dryRun(p, spec(1, { expect: [floor] }), () => ok(1))).toThrow('tx: a dry run checks no expectation: its spec carries no expect entries');
    expect(bits(p)).toBe(before);
  });

  it('P6: a throw inside the callback is undone and rethrown, its op named under the form `dry`', () => {
    const p = wayArena();
    const before = bits(p);
    const cause = new Error('boom');
    let thrown: unknown;
    try {
      dryRun(p, spec(1), (o) => { must(twoSplits(p)(o)); throw cause; });
    } catch (e) {
      thrown = e;
    }
    expect((thrown as Error).message).toBe('tx 8/L1/dry/fn: boom');
    expect((thrown as Error).cause).toBe(cause);
    expect(bits(p)).toBe(before);
    expect(() => dryRun(p, spec(1), (o) => setOwner(o, [999], 'block:1'))).toThrow(/^tx 8\/L1\/dry\/setOwner: tx: face 999 is not live/);
    expect(bits(p)).toBe(before);
  });

  it('a throw inside a batch on the same arena: the dry run refuses to open there', () => {
    const p = wayArena();
    const before = bits(p);
    expect(() => tx(p, spec(1), () => dryRun(p, spec(1), () => ok(1)))).toThrow(/another batch is open on this arena/);
    expect(bits(p)).toBe(before);
  });
});

describe('S11 line 2: Kernel.dryRun — the services read its overlay, and every value read in it is dead after it', () => {
  const stale = (k: Kernel, key: PlatKey, v: unknown): void => {
    expect(v).toBeTypeOf('object');
    expect(() => k.assertCurrent(v, key)).toThrow(DEAD);
  };
  const perEdge = (k: Kernel, key: PlatKey, f: FaceId): number[] => k.view(key, 1).rings(f)[0].map(() => 100);

  it('P5: the result object and a façade writer\'s result', () => {
    const p = wayArena();
    const k = kernelOver([p]);
    let split: unknown;
    const before = bits(p);
    const r = k.dryRun(spec(1), (o) => {
      split = k.geom.splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000));
      k.assertCurrent(split, GROUND); // current inside
      return ok(p.vertices.x[must(split as KernelResult<number>)]);
    });
    expect(r).toEqual({ ok: true, value: 1000, warnings: [] });
    expect(bits(p)).toBe(before);
    stale(k, GROUND, r);
    stale(k, GROUND, split);
  });

  it('P6: after a throw inside it, the values read before the throw are dead too', () => {
    const p = wayArena();
    const k = kernelOver([p]);
    const before = bits(p);
    const seen: unknown[] = [];
    expect(() => k.dryRun(spec(1), (o) => {
      seen.push(k.resolve(WAY, GROUND), k.geom.splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000)));
      throw new Error('boom');
    })).toThrow('tx 8/L1/dry/fn: boom');
    expect(bits(p)).toBe(before);
    for (const v of seen) stale(k, GROUND, v);
    expect(() => k.geom.offsetFace(0, [100])).toThrow(/is called only inside one/); // its frame is gone
  });

  it('P8: a service that reads the open transaction reads the dry run\'s', () => {
    const p = wayArena();
    const k = kernelOver([p]);
    const f = faceAt(p, 1, 1000, 1000);
    const r = k.dryRun(spec(1), () => k.geom.offsetFace(f, perEdge(k, GROUND, f)));
    expect(r.ok && r.value.length).toBe(1);
    stale(k, GROUND, r);
  });

  it('P9: every service\'s value read in it, and a view\'s own reads, though the view was taken before it', () => {
    const p = wayArena();
    const k = kernelOver([p]);
    const f = faceAt(p, 1, 1000, 1000);
    const box = { minX: 0, minY: 1000, maxX: 4000, maxY: 3000 };
    const earlier = k.view(GROUND, 1);
    const read: Record<string, unknown> = {};
    must(k.dryRun(spec(1), (o) => {
      must(k.geom.splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000)));
      read.resolve = k.resolve(WAY, GROUND);
      read.geomResolve = k.geom.resolve(WAY, GROUND);
      read.stretch = k.resolve({ chain: WAY, from: pt(0, 2000), to: pt(1000, 2000) }, GROUND);
      read.view = k.view(GROUND, 1);
      read.query = k.index.query(GROUND, 1, box);
      read.pointLocate = k.geom.pointLocate(GROUND, 1, pt(1000, 2000));
      read.indexPointLocate = k.index.pointLocate(GROUND, 1, pt(1000, 2000));
      read.faceNeighbours = k.geom.faceNeighbours(GROUND, f, 1);
      read.viewQuery = earlier.query(box);
      read.viewPointLocate = earlier.pointLocate(pt(1000, 2000));
      read.viewNeighbours = earlier.neighbours(f);
      for (const [name, v] of Object.entries(read)) expect(() => k.assertCurrent(v, GROUND), `${name} inside`).not.toThrow();
      return ok(null);
    }));
    for (const [name, v] of Object.entries(read)) expect(() => k.assertCurrent(v, GROUND), name).toThrow(DEAD);
    expect(() => (read.view as LevelView).faces()).toThrow(DEAD);
    k.assertCurrent(earlier, GROUND);
    expect(earlier.faces()).toHaveLength(2);
    // read again after it, each is current
    for (const v of [k.resolve(WAY, GROUND), k.view(GROUND, 1), k.index.query(GROUND, 1, box), earlier.neighbours(f)]) k.assertCurrent(v, GROUND);
  });

  it('P9: a value read on its arena inside a transaction nested on another arena is its own; the other arena\'s stay', () => {
    const p = wayArena();
    const q = raisedArena();
    const k = kernelOver([p, q]);
    let onB: unknown;
    let onA: unknown;
    let split: unknown;
    must(k.dryRun(spec(1, { key: RAISED }), () => k.tx(spec(1), (o) => {
      split = k.geom.splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000));
      onB = k.resolve(WAY, RAISED);
      onA = k.resolve(WAY, GROUND);
      return ok(null);
    })));
    stale(k, RAISED, onB);
    k.assertCurrent(split, GROUND); // A's batch committed
    expect(() => k.assertCurrent(onA, GROUND)).toThrow(/stamped at version 1, arena ground\/0 is at version 2/); // a plain stale value, never re-stamped
  });

  it('P4 (b): a dry run on arena B inside a transaction on arena A: each reads its own, and A commits as it would have', () => {
    const run = (dry: boolean): { p: Plat; k: Kernel; inA: KernelResult<unknown>; inB: KernelResult<unknown> | null } => {
      const p = wayArena();
      const q = raisedArena();
      const k = kernelOver([p, q]);
      const fa = faceAt(p, 1, 1000, 1000);
      const fb = faceAt(q, 1, 1000, 1000);
      let inB: KernelResult<unknown> | null = null;
      let inA!: KernelResult<unknown>;
      const before = bits(q);
      const r = k.tx(spec(1), (o) => {
        must(k.geom.splitThrough(o, between(p, [0, 2000], [4000, 2000]), pt(1000, 2000)));
        if (dry) {
          must(k.dryRun(spec(1, { key: RAISED }), (b) => {
            must(k.geom.splitThrough(b, between(q, [0, 2000], [4000, 2000]), pt(3000, 2000)));
            inB = k.geom.offsetFace(fb, perEdge(k, RAISED, fb));
            return ok(null);
          }));
          expect(bits(q)).toBe(before);
          stale(k, RAISED, inB); // dead as soon as the dry run returned
        }
        inA = k.geom.offsetFace(fa, perEdge(k, GROUND, fa));
        k.assertCurrent(inA, GROUND);
        return ok(null);
      });
      expect(r.ok).toBe(true);
      return { p, k, inA, inB };
    };
    const plain = run(false);
    const nested = run(true);
    expect(bits(nested.p)).toBe(bits(plain.p));
    expect(nested.inA).toEqual(plain.inA);
    expect(nested.inA.ok).toBe(true);
    expect((nested.inB as KernelResult<unknown> | null)?.ok).toBe(true);
    nested.k.assertCurrent(nested.inA, GROUND); // re-stamped by A's commit, not by the dry run's end
  });

  it('P10: an overlay kept from a dry run is closed: a façade writer refuses it with today\'s text, the arena unchanged', () => {
    const p = wayArena();
    const k = kernelOver([p]);
    let kept!: Overlay;
    let h!: HalfEdgeId;
    must(k.dryRun(spec(1), (o) => { kept = o; h = between(p, [0, 2000], [4000, 2000]); return ok(null); }));
    const before = `${bits(p)}#${state(p)}#${p.version}`;
    expect(() => k.geom.splitThrough(kept, h, pt(1000, 2000))).toThrow('kernel: the overlay is no open transaction: its batch committed, was rejected or threw (§3.3; N-55 (5); C-0290)');
    expect(`${bits(p)}#${state(p)}#${p.version}`).toBe(before);
  });
});

