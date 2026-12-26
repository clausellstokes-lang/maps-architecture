// The band certificate (certificate.ts; round S18, LINE 3): what it cuts, what it must never cut, and each of its rules by
// the pin it carries. SOUNDNESS is the pin that matters — a cut must mean that no lawful route exists —: the second
// reader's two constructed arenas (T1: two runs that share no vertex 1 cm apart; T2: a wedge whose arm is split only
// because another segment of the same chain gives its far end a neighbour), both of which commit, and every chain of
// register/s18-gates.json, before its insertion. The run over the kernel's own commits is a step of the round's chain
// (PLAT_CERTIFY_COMMITS, certifyChain.ts); B-FUZZ and the fidelity property tally every counted refusal by it (caps.ts).
// No committed chain is known to need its leak join (C-LEAK): §3.10 lets an arc pass a vertex nearer than minEdge only where
// that vertex is joined to one of the arc's ends, and the gate or host there already joins the cells along those edges. It
// stays as the wider reading and is pinned on what it changes, a refusal it leaves open. The 3 cm rim (C-RIM) moves no
// reading known: the argument is in the notes ('Hardening round S18').
import { describe, expect, it } from 'vitest';
import type { Plat } from '../../../src/arena/index.js';
import type { Level } from '../../../src/types/index.js';
import type { ArenaSpec } from '../step1-2/support.js';
import { countedRefusal } from './caps.js';
import type { P2, Rules } from './certificate.js';
import { certifyChain } from './certifyChain.js';
import { fidelityProblems } from './fidelity.js';
import { insert, optsOf, REGISTER, ROUTER_SET_REFUSED, standing, type GateCase } from './gateCases.js';
import { dissolvableProblems, ins } from './shapeOracle.js';
import { allProblems, framed, indexed, TIMEOUT, tx } from './support.js';

/** An L0 arena in the 4 000 cm square: polylines, each run's vertices given once (shared points one vertex). */
function runs(...lines: readonly (readonly P2[])[]): Plat {
  const vertices: [number, number, Level][] = [[0, 0, 0], [4000, 0, 0], [4000, 4000, 0], [0, 4000, 0]];
  const edges: [number, number, Level][] = [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 0, 0]];
  const at = (q: P2): number => {
    const i = vertices.findIndex((v) => v[0] === q[0] && v[1] === q[1]);
    return i >= 0 ? i : vertices.push([q[0], q[1], 0]) - 1;
  };
  for (const line of lines) for (let k = 1; k < line.length; k++) edges.push([at(line[k - 1]), at(line[k]), 0]);
  const spec: ArenaSpec = { vertices, edges };
  return indexed(spec).plat;
}

const T1: { readonly arena: () => Plat; readonly chain: readonly P2[] } = {
  arena: () => runs([[100, 2000], [3900, 2000]], [[100, 2000], [1000, 2001], [2900, 2001], [3900, 2000]]),
  chain: [[2000, 1000], [2010, 3000]],
};
const T2: typeof T1 = {
  arena: () => runs([[3200, 2020], [200, 2000], [3220, 2000]]),
  chain: [[3190, 2500], [3240, 1500], [1700, 1500], [1700, 2500]],
};
/** Three runs of one apex, 6.7 cm from the next where the chain crosses: the outer two a conflict pair. */
const CONFLICT: typeof T1 = {
  arena: () => runs([[3800, 2000], [200, 2000], [3800, 2030]], [[200, 2000], [3800, 2060]]),
  chain: [[1000, 1500], [1000, 2500]],
};
const cutOf = (c: typeof T1, rules: Rules = {}): ReturnType<typeof certifyChain> => certifyChain(c.arena(), 0, 'mandatory', c.chain, {}, rules);

describe('LINE 3 (round S18): the band certificate is sound — a chain that commits is never cut', () => {
  for (const [name, c, off] of [['T1 (two runs that share no vertex, 1 cm apart; mutant C-SHARE)', T1, { share: false }], ['T2 (an arm split through a neighbour another segment gives; mutant C-ALONE)', T2, { joint: false }]] as const) {
    it(`${name}: connected, and the chain commits, judged; cut with that rule off`, () => {
      expect(cutOf(c)).toBeNull();
      expect(cutOf(c, off)).not.toBeNull();
      const p = c.arena();
      expect(allProblems(p)).toEqual([]);
      const r = ins(tx(p, 0), c.chain, [{ role: 'way', entity: 'way:c' }]);
      expect(r.ok, r.ok ? '' : `${r.code} ${r.detail}`).toBe(true);
      if (!r.ok) return;
      expect(fidelityProblems(p, 0, 'mandatory', c.chain, {}, r.value.placed, 'way:c')).toEqual([]);
      expect(allProblems(p)).toEqual([]);
      expect(dissolvableProblems(p)).toEqual([]);
    }, TIMEOUT);
  }
  for (const c of [...REGISTER.cases, ...REGISTER.refused]) {
    it(`${c.name}: connected before the gate route commits it${REGISTER.refused.includes(c) ? ' (round S18 did; since round S22 the refusal is open)' : ''}`, () => {
      const { p, last } = standing(c);
      expect(certifyChain(p, last.level, last.cls, last.points, optsOf(last))).toBeNull();
    }, TIMEOUT);
  }
  it('5501/mandatory/3455/way:m again with no seat admitted by a partner: cut (mutant C-PAIR)', () => {
    const { p, last } = standing(REGISTER.cases.find((c) => c.name === '5501/mandatory/3455/way:m') as GateCase);
    expect(certifyChain(p, last.level, last.cls, last.points, optsOf(last), { pair: false })).not.toBeNull();
  }, TIMEOUT);
});

describe('LINE 3 (round S18): what the certificate leaves open', () => {
  it('a refusal cut only without the leak join — a cell joined past a route vertex an arc may pass — stays open (mutant C-LEAK: cut)', () => {
    const p = framed(4000);
    for (const [i, line] of ([[[1868, 2063], [2518, 1792]], [[1872, 2059], [2366, 1901]], [[1855, 2056], [2083, 2009]]] as const).entries()) expect(ins(tx(p, 0), line, [{ role: 'way', entity: `way:r${i}` }]).ok).toBe(true);
    const chain = [[1889, 2292], [2216, 1404]] as const;
    expect(certifyChain(p, 0, 'mandatory', chain, {})).toBeNull();
    expect(certifyChain(p, 0, 'mandatory', chain, {}, { leak: false })).not.toBeNull();
    const r = ins(tx(p, 0), chain, [{ role: 'way', entity: 'way:c' }]);
    expect(r.ok ? 'ok' : countedRefusal(r.code, r.detail)).toBe(true);
  }, TIMEOUT);
});

describe('LINE 3 (round S18): what the certificate cuts', () => {
  it('a conflict pair: three runs of one apex within minEdge of one another across the band of a two-point chain; the chain is refused for the bound (mutant C-CONF: connected)', () => {
    const cut = cutOf(CONFLICT);
    expect(cut?.segment).toEqual([[1000, 1500], [1000, 2500]]);
    expect(cut?.walls.some((w) => w.endsWith('conflict'))).toBe(true);
    expect(cutOf(CONFLICT, { conflict: false })).toBeNull();
    const p = CONFLICT.arena();
    expect(allProblems(p)).toEqual([]);
    const r = ins(tx(p, 0), CONFLICT.chain, [{ role: 'way', entity: 'way:c' }]);
    expect(r.ok ? 'ok' : countedRefusal(r.code, r.detail)).toBe(true);
  }, TIMEOUT);

  // A run that spans the band and cannot be split (mutant C-SPLIT: connected). The router set's three walls: integrated-999
  // and relief-60 183 in both configurations, one-segment chains.
  const routerSet = (id: string): GateCase => ({ name: id, shape: '', routerSet: id, refusedOnBase: ROUTER_SET_REFUSED.get(id) as string, warnings: [], placed: [] });
  for (const [c, segment, wall] of [
    [REGISTER.cut[0], REGISTER.cut[0].segment, '(1673, 1343)–(3144, 2538) L0 unsplittable'],
    [routerSet('integrated-999'), [[-80536, 37333], [-80509, 37588]], '(-80450, 37397)–(-80658, 37491) L0 unsplittable'],
    [routerSet('site-relief-60-default-183'), [[84990, 17737], [85629, 18941]], '(85442, 18765)–(85637, 18699) L0 unsplittable'],
    [routerSet('site-relief-60-coarse-183'), [[84990, 17737], [85629, 18941]], '(85442, 18765)–(85637, 18699) L0 unsplittable'],
  ] as const) {
    it(`${c.name}: cut by the unsplittable arm ${wall}, and refused for the bound`, () => {
      const { p, last } = standing(c);
      const cut = certifyChain(p, last.level, last.cls, last.points, optsOf(last));
      expect(cut?.segment).toEqual(segment);
      expect(cut?.walls).toContain(wall);
      expect(certifyChain(p, last.level, last.cls, last.points, optsOf(last), { split: false })).toBeNull();
      const r = insert(p, last);
      expect(r.ok ? 'ok' : countedRefusal(r.code, r.detail)).toBe(true);
    }, TIMEOUT);
  }
});
