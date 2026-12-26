// The trace of a wall laid along an older wall's line (M0-c-04 S16's loan of enceinte/trace.ts, LINE 2; J897): with
// `JoinedLine.joined` the older wall's own sides over water, its water gates', are exempt as a water gate's course is, and the wall's
// committed edge there takes the older wall's standing `wall_gate`. Nothing else over water is let through, and without `joined`
// neither is that. On the small river site, whose first wall crosses the river at two water gates.
import { describe, expect, it } from 'vitest';
import { STAGES, type KernelResult, type LatticePoint } from '@plat/kernel';
import type { Enceinte } from '@plat/model';
import { baseEnceinte, siteContext, traceLine, type TraceOptions, type Traced } from '../../src/index.js';
import type { JoinedLine } from '../../src/enceinte/trace.js';
import { edgesWith, GROUND, P, riverCommitted, verticesWith } from './support.js';

/** A second wall on `line` over the small river site, joined to its first wall or not. The site is kept from call to call: one that is laid has a seed of its own. */
function second(change: (line: LatticePoint[], gate: readonly [LatticePoint, LatticePoint]) => LatticePoint[], joined = true, seed = 1): { r: KernelResult<Enceinte & { readonly traced: Traced }>; plat: ReturnType<typeof riverCommitted>['plat']; gates: string[] } {
  const c = riverCommitted(seed);
  const older = traceLine({ trace: { role: 'wall', entity: 'enceinte:1' } }, c.k, GROUND);
  const gates = edgesWith(c.plat, 'wall_gate').flatMap((e) => e.rows.filter((q) => q.role === 'wall_gate').map((q) => q.entity)).sort();
  const ends = [0, 1].map((o) => verticesWith(c.plat, 'gate_end', gates[0], o)[0]) as [LatticePoint, LatticePoint];
  const line = change(older, ends);
  const laid: JoinedLine = { line, edge: line, crossings: [], shores: [], ...(joined ? { joined: older } : {}) };
  const opts: TraceOptions = { key: GROUND, stage: 2, core: [], batchStage: STAGES.S5, laid };
  const r = baseEnceinte.trace(line, [], [], c.site.terrain, c.water, { waterfront: 'open', placement: 'aroundAll' }, siteContext(c.site), c.k, opts);
  return { r, plat: c.plat, gates };
}
const same = (a: LatticePoint, b: LatticePoint): boolean => a.x === b.x && a.y === b.y;

describe('a wall laid on an older wall\'s line', { timeout: 120_000 }, () => {
  it('the older wall\'s water gates serve it: laid whole, no water gate of its own, both walls\' rows on each gate\'s edge', () => {
    const { r, plat, gates } = second((l) => l, true, 2);
    expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe('ok');
    expect(gates.length).toBeGreaterThan(0);
    expect(r.ok && r.value.traced.waterGates).toEqual([]);
    const edges = edgesWith(plat, 'wall_gate');
    expect(edges).toHaveLength(gates.length);
    for (const e of edges) expect(e.rows.filter((q) => q.role === 'wall').map((q) => q.entity).sort()).toEqual(['enceinte:1', 'enceinte:2']);
    expect(edgesWith(plat, 'wall', 'enceinte:2')).toHaveLength(edgesWith(plat, 'wall', 'enceinte:1').length);
  });

  it('without the older line it is refused as today, before anything is written', () => {
    const { r, plat } = second((l) => l, false);
    expect(r).toMatchObject({ ok: false, code: 'E_INVARIANT' });
    expect(r.ok ? '' : r.detail).toMatch(/^water: the trace's side .* lies over water or a reservation and is no water gate's course/);
    expect(edgesWith(plat, 'wall', 'enceinte:2')).toEqual([]);
  });

  it('a side over the water beside the gate\'s own is refused, joined or not: 20 m along the river, and on the way between', () => {
    for (const joined of [true, false]) {
      const { r } = second((l, [a, b]) => l.map((q) => (same(q, a) || same(q, b) ? P(q.x, q.y + 2_000) : q)), joined);
      expect(r.ok ? '' : r.detail).toMatch(/lies over water or a reservation and is no water gate's course/);
    }
    // One point more on the chord, in mid-river: its two halves are no side of the older wall.
    const { r } = second((l, [a, b]) => l.flatMap((q, i) => ((same(q, a) && same(l[(i + 1) % l.length], b)) || (same(q, b) && same(l[(i + 1) % l.length], a)) ? [q, P(Math.round((a.x + b.x) / 2), Math.round((a.y + b.y) / 2) + 40)] : [q])));
    expect(r.ok ? '' : r.detail).toMatch(/lies over water or a reservation and is no water gate's course/);
  });
});
