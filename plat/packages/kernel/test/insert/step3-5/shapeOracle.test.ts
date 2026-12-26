// The oracles of the `shape` row judged themselves (shapeOracle.ts; M0-a-05's hardening round S21, LINE 2; C-0711): each fault
// is planted by hand on an arena the oracles pass, and each is reported by name.
import { beforeEach, describe, expect, it } from 'vitest';
import { addRole, removeRoleRow, roleInfo, rowsOn, VERTEX_SPLIT, type Plat } from '../../../src/arena/index.js';
import { insertChain, type ChainInsert } from '../../../src/insert/insertChain.js';
import { removeEdges, retypeEdges } from '../../../src/tx/index.js';
import { commit } from '../../tx/support.js';
import { dissolvableProblems, extraRows, idleRows, ins, missingRows, renamed, restarted, shapeProblems, shapeRows, watchInsertion } from './shapeOracle.js';
import { framed, pt, tx, vertexAtPoint } from './support.js';

type XY = readonly [number, number];
const ROLE = 'invisible';
const A: readonly XY[] = [[3142, 2862], [499, 2966]];
const V: XY = [1800, 2915];
const C: readonly XY[] = [A[0], V, A[1]];

function put(p: Plat, points: readonly XY[], entity: string, role = ROLE): void {
  const rows = [{ role, entity }];
  const note = watchInsertion(p, 2, rows);
  note((commit(p, 2, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), rows, 'mandatory'), { rederivesFrom: 0 as never }).value as ChainInsert).placed);
}

const drop = (p: Plat, entity: string): void => void commit(p, 2, (o) => removeEdges(o, { role: ROLE, entity }), { rederivesFrom: 0 as never });

/** Takes the `shape` rows off the vertex at a point, by the arena's own writer: no op of the kernel does it. */
function strip(p: Plat, at: XY): void {
  for (const r of rowsOn(p, 'vertex', vertexAtPoint(p, ...at))) if (roleInfo(p.roles.kind[r]).name === 'shape') removeRoleRow(p, r);
}

const plant = (p: Plat, at: XY, entity: string): void => void addRole(p, vertexAtPoint(p, ...at), { role: 'shape', entity }, 2);

describe('the oracles of the `shape` row', () => {
  let p: Plat;
  beforeEach(() => {
    // C along A's run through an own point, and x crossing both away from it: one row, and a plain crossing without one.
    p = framed();
    put(p, A, 'A');
    put(p, C, 'C');
    put(p, [[1000, 1500], [1000, 3600]], 'x');
    expect(shapeRows(p)).toEqual(['C@1800,2915/L2']);
    expect(shapeProblems(p)).toEqual([]);
    expect(dissolvableProblems(p)).toEqual([]);
  });
  const crossing = (): XY => {
    const v = Array.from({ length: p.slots.vertex.top }, (_, i) => i).find((i) => p.vertices.x[i] === 1000 && (p.vertices.flags[i] & VERTEX_SPLIT) !== 0) as number;
    return [p.vertices.x[v], p.vertices.y[v]];
  };

  it('a row taken out by hand is missing, by name; dissolvableProblems says so too', () => {
    strip(p, V);
    expect(missingRows(p)).toEqual(['a missing shape row: C at (1800, 2915) L2']);
    expect(dissolvableProblems(p)).toEqual(['a missing shape row: C at (1800, 2915) L2']);
    expect(missingRows(p), 'asked again').toHaveLength(1);
  });

  it('a row of a third entity, or of the other chain, does not stand for the missing one', () => {
    strip(p, V);
    plant(p, V, 'x');
    plant(p, V, 'A');
    expect(missingRows(p)).toEqual(['a missing shape row: C at (1800, 2915) L2']);
  });

  it('an own point dissolved for want of its row is reported while its chain runs there', () => {
    strip(p, V);
    drop(p, 'A');
    expect(vertexAtPoint(p, ...V)).toBe(-1);
    expect(missingRows(p)).toEqual(['an own point is gone: C at (1800, 2915) L2, and its entity still runs there']);
  });

  it('a removal that ends the row takes the point off the list: A gone (M3), or C gone (M1)', () => {
    drop(p, 'C');
    expect(shapeProblems(p)).toEqual([]);
    const q = framed();
    put(q, A, 'A');
    put(q, C, 'C');
    drop(q, 'A');
    expect(shapeRows(q)).toEqual([]);
    expect(shapeProblems(q)).toEqual([]);
  });

  it('an idle row: of an entity that is not at the vertex, on a vertex without the flag, and of one alone there', () => {
    plant(p, V, 'gone');
    expect(idleRows(p)).toEqual(['an idle shape row: gone at (1800, 2915) L2: its entity is on 0 of the vertex\'s edges']);
    expect(shapeProblems(p)).toEqual(expect.arrayContaining(idleRows(p)));
    const v = vertexAtPoint(p, ...V);
    p.vertices.flags[v] &= ~VERTEX_SPLIT;
    expect(idleRows(p).filter((l) => l.includes(' C at '))).toEqual(['an idle shape row: C at (1800, 2915) L2: the vertex carries no split flag']);
    const q = framed();
    put(q, C, 'C');
    const w = vertexAtPoint(q, ...V);
    q.vertices.flags[w] |= VERTEX_SPLIT;
    plant(q, V, 'C');
    expect(idleRows(q)).toEqual(['an idle shape row: C at (1800, 2915) L2: its entity is alone at the vertex']);
  });

  it('a row planted at a plain crossing guards something, but no insertion was due it: one too many', () => {
    const at = crossing();
    plant(p, at, 'C');
    expect(idleRows(p)).toEqual([]);
    expect(missingRows(p)).toEqual([]);
    expect(extraRows(p)).toEqual([`one shape row too many: C at (${at[0]}, ${at[1]}) L2`]);
    expect(shapeProblems(p)).toEqual(extraRows(p));
  });

  it('one too many is asked of an exact ledger alone: not after an entity\'s second insertion, a rekey or a new start', () => {
    const at = crossing();
    renamed(p, 'C', 'C');
    plant(p, at, 'C');
    expect(extraRows(p)).toEqual([]);
    const q = framed();
    put(q, A, 'A');
    put(q, A, 'A');
    plant(q, A[0], 'A');
    expect(extraRows(q)).toEqual([]);
    const r = framed();
    put(r, A, 'A');
    restarted(r);
    plant(r, A[0], 'A');
    expect(extraRows(r)).toEqual([]);
  });

  /** The rekey of an entity's row of one role, in a batch of its own. */
  const rekey = (q: Plat, roles: readonly string[], from: string, to: string): void =>
    void commit(q, 2, (o) => {
      let r = retypeEdges(o, { role: roles[0], entity: from }, [], [], { from, to });
      for (const role of roles.slice(1)) if (r.ok) r = retypeEdges(o, { role, entity: from }, [], [], { from, to });
      return r;
    }, { rederivesFrom: 0 as never });

  it('a row lost by a rekey is missing where ONE role of the entity passes the point', () => {
    rekey(p, [ROLE], 'C', 'D');
    renamed(p, 'C', 'D');
    expect(shapeRows(p)).toEqual(['D@1800,2915/L2']);
    expect(shapeProblems(p)).toEqual([]);
    strip(p, V);
    renamed(p, 'D', 'D');
    expect(missingRows(p)).toEqual(['a missing shape row: D at (1800, 2915) L2']);
  });

  it('where the roles of the entity only meet at the point, a rekey role by role ends its row and none is asked for; the point stays', () => {
    // The class of PLAT_FUZZ_SEED 664714501, sequence 108940852: `kerb` ends at V, ROLE begins there, A runs through and y
    // crosses there, so that the split flag outlives the rekey.
    const met = (): Plat => {
      const q = framed();
      put(q, A, 'A');
      put(q, [A[0], V], 'C', 'kerb');
      put(q, [V, A[1]], 'C');
      put(q, [[1800, 1500], V, [1800, 3600]], 'y');
      expect(shapeRows(q)).toEqual(['C@1800,2915/L2', 'y@1800,2915/L2']);
      expect(shapeProblems(q)).toEqual([]);
      return q;
    };
    const q = met();
    rekey(q, ['kerb', ROLE], 'C', 'D');
    expect(shapeRows(q)).toEqual(['y@1800,2915/L2']);
    expect(q.vertices.flags[vertexAtPoint(q, ...V)] & VERTEX_SPLIT).not.toBe(0);
    renamed(q, 'C', 'D');
    expect(shapeProblems(q)).toEqual([]);
    drop(q, 'A');
    drop(q, 'y');
    expect(vertexAtPoint(q, ...V)).not.toBe(-1);
    expect(shapeProblems(q)).toEqual([]);
    // A row that stands after the rekey stays on the ledger, and so does another entity's: each is asked for later.
    for (const [from, to] of [['C', 'C'], ['x', 'C']] as const) {
      const w = met();
      renamed(w, from, to);
      strip(w, V);
      expect(missingRows(w).sort()).toEqual(['a missing shape row: C at (1800, 2915) L2', 'a missing shape row: y at (1800, 2915) L2']);
    }
  });

  it('`ins` notes its insertion as watchInsertion does; a refusal notes nothing', () => {
    const q = framed();
    expect(ins(tx(q, 2), A, [{ role: ROLE, entity: 'A' }]).ok).toBe(true);
    expect(ins(tx(q, 2), C, [{ role: ROLE, entity: 'C' }]).ok).toBe(true);
    expect(ins(tx(q, 2), [V], [{ role: ROLE, entity: 'D' }]).ok).toBe(false);
    expect(shapeProblems(q)).toEqual([]);
    strip(q, V);
    expect(missingRows(q)).toEqual(['a missing shape row: C at (1800, 2915) L2']);
  });
});
