// M0-a-06, hardening round S11, line 1 (Q205, L26): the commit-time refusal by §3.10's role-consistency row carries the
// refused chain's role key as a field (`TxResult`'s `refused`, tx/types.ts) beside its unchanged code and text, and no
// other refusal has the property: not an op's or the callback's (a key their own result carried is not passed on), not a
// class floor's, E_WORK_LIMIT's, the level or index-freshness rows', nor any row of `TxEnv.invariants`.
import { describe, expect, it } from 'vitest';
import { addRole, allocVertex, isFaceLive, type Plat } from '../../src/arena/index.js';
import { indexChange, ITEM_FACE } from '../../src/index/index.js';
import { insertChain } from '../../src/insert/index.js';
import { suiteEnv } from '../../src/invariants/index.js';
import { ok, type KernelResult } from '../../src/num/index.js';
import { kernelOp, tx, type Overlay, type TxEnv } from '../../src/tx/index.js';
import type { Invariant, Level, RoleKey } from '../../src/types/index.js';
import { GROUND, kernelOver } from '../facade/support.js';
import { framed, lin, must, pt, spec, state } from './support.js';

type Pts = readonly (readonly [number, number])[];

function lay(o: Overlay, role: string, entity: string, pts: Pts, closed = false): void {
  must(insertChain(o, pts.map(([x, y]) => pt(x, y)), [{ role, entity }], 'mandatory', closed ? { closed: true } : {}));
}

/** A way along y = `y` and a second piece of the same way leaving its middle: three of its edges at one vertex. */
function branchingWay(o: Overlay, entity: string, y: number): void {
  lay(o, 'way', entity, [[500, y], [2000, y], [3500, y]]);
  lay(o, 'way', entity, [[2000, y], [2000, y + 700]]);
}

const square = (x: number, y: number, s: number): Pts => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
const branches = (role: string, entity: string): string => `(${role}, ${entity}) branches: a linear role forms simple chains or rings (§3.10 role consistency)`;

/** The refusal of a callback batch: the whole result object, asserted a refusal that left the arena as it was. */
function refusal(p: Plat, level: Level, fn: (o: Overlay) => KernelResult<unknown>, env: TxEnv = {}, over = {}): { code: string; detail: string; refused?: RoleKey } {
  const before = state(p);
  const r = tx(p, spec(level, over), fn, env);
  expect(r.ok).toBe(false);
  expect(state(p)).toBe(before);
  return r as never;
}

describe('S11 line 1: a role-consistency refusal names its chain by its role key', () => {
  it('P1: a way branching at commit, and a shore ring welded into a branch: code and text as they were, the key beside them', () => {
    const way = refusal(framed(), 1, (o) => { branchingWay(o, 'way:1', 1000); return ok(null); });
    expect(way).toEqual({ ok: false, code: 'E_INVARIANT', detail: branches('way', 'way:1'), refused: { role: 'way', entity: 'way:1', ordinal: 0 } });

    const shore = refusal(framed(), 0, (o) => {
      lay(o, 'shore', 'water:river:0', square(1000, 1000, 1500), true);
      lay(o, 'shore', 'water:river:0', [[2500, 2500], [3300, 3300]]);
      return ok(null);
    });
    expect(shore).toEqual({ ok: false, code: 'E_INVARIANT', detail: branches('shore', 'water:river:0'), refused: { role: 'shore', entity: 'water:river:0', ordinal: 0 } });
  });

  it('P1: a way in two parts carries its key too, its text unchanged', () => {
    const r = refusal(framed(), 1, (o) => { lay(o, 'way', 'way:1', [[0, 1000], [1500, 1000]]); lay(o, 'way', 'way:1', [[2500, 1000], [4000, 1000]]); return ok(null); });
    expect(r).toEqual({ ok: false, code: 'E_INVARIANT', detail: '(way, way:1) lies in 2 parts, more than the 1 it declares (§3.10 role consistency; split it by rekey first, §3.4)', refused: { role: 'way', entity: 'way:1', ordinal: 0 } });
  });

  it('P2: of two branching chains the key is the one the text prints: the first in the record\'s order, not in the batch\'s', () => {
    const r = refusal(framed(), 1, (o) => { branchingWay(o, 'way:2', 2500); branchingWay(o, 'way:1', 800); return ok(null); });
    expect(r.detail).toBe(branches('way', 'way:1'));
    expect(r.refused).toEqual({ role: 'way', entity: 'way:1', ordinal: 0 });
  });

  it('P4: through createKernel\'s façade the caller gets the same key and text', () => {
    const k = kernelOver([framed()]);
    const r = k.tx(spec(1), (o) => { branchingWay(o, 'way:1', 1000); return ok(null); });
    expect(r).toEqual({ ok: false, code: 'E_INVARIANT', detail: branches('way', 'way:1'), refused: { role: 'way', entity: 'way:1', ordinal: 0 } });
    k.assertCurrent(r, GROUND);
  });
});

describe('S11 line 1, P3: no other refusal has the property', () => {
  /** A refusal carrying a role key of its own, as no op writes one: put on by a cast. */
  const withKey = (detail: string): KernelResult<never> => ({ ok: false, code: 'E_LEVEL', detail, refused: { role: 'way', entity: 'way:9', ordinal: 0 } }) as KernelResult<never>;
  const lacks = (r: { code: string; detail: string }, code: string, detail: string | RegExp): void => {
    expect(r.code).toBe(code);
    if (typeof detail === 'string') expect(r.detail).toBe(detail);
    else expect(r.detail).toMatch(detail);
    expect('refused' in r).toBe(false);
  };

  it('the callback\'s own refusal and a declared op\'s: a key their result carries is not passed on', () => {
    lacks(refusal(framed(), 1, () => withKey('mine')), 'E_LEVEL', 'mine');
    const r = tx(framed(), spec(1, { ops: [kernelOp('setOwner', lin(1), 0, () => withKey('mine'))] }));
    lacks(r as never, 'E_LEVEL', 'setOwner (op 0): mine');
  });

  it('E_WORK_LIMIT', () => {
    lacks(refusal(framed(), 1, (o) => { insertChain(o, [pt(0, 2000), pt(4000, 2000)], [{ role: 'way', entity: 'way:1' }], 'mandatory'); return ok(null); }, {}, { workLimit: 0 }), 'E_WORK_LIMIT', /./);
  });

  it('a class floor\'s', () => {
    const floor: Invariant = { name: 'block floor', scope: 'batch', class: 'hard', kind: 'classFloor', faceClass: 'block' };
    lacks(refusal(framed(), 1, (o) => { lay(o, 'district_bound', 'district:7', [[0, 3950], [4000, 3950]]); return ok(null); }, { floors: () => ({ minWidthCm: 100 }) }, { expect: [floor] }), 'E_BELOW_MIN_WIDTH', /^block floor: /);
  });

  it('level consistency\'s', () => {
    const p = framed();
    lacks(refusal(p, 2, () => { addRole(p, allocVertex(p, pt(500, 500), 1), { role: 'junction', entity: 'j:1' }, 2); return ok(null); }), 'E_INVARIANT', 'a vertex at (500, 500) is coarser than every edge and row at it');
  });

  it('index freshness\'s: a batch that wrote a coarser level\'s index', () => {
    const p = framed();
    let f = 0;
    while (!isFaceLive(p, 0, f)) f++;
    lacks(refusal(p, 1, (o) => { lay(o, 'way', 'way:1', [[0, 2000], [4000, 2000]]); indexChange(p, { kind: ITEM_FACE, level: 0, slot: f }); return ok(null); }), 'E_INVARIANT', /^an L1 batch wrote the L0 index/);
  });

  it('a row of the suite\'s alone, though its text prints a (role, entity)', () => {
    const env = suiteEnv({ context: { chainParts: (role) => (role === 'shore' ? 1 : null) } });
    const r = refusal(framed(), 0, (o) => { lay(o, 'shore', 'water:lake:0', square(500, 500, 1000), true); lay(o, 'shore', 'water:lake:0', square(2500, 2500, 1000), true); return ok(null); }, env);
    lacks(r, 'E_INVARIANT', 'role-consistency: (shore, water:lake:0) lies in 2 parts, more than the 1 it declares');
  });
});

