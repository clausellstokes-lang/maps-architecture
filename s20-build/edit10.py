D='/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/'
s=open(D+'later-fork.test.ts').read()
a=s.index("const L1: KernelTx"); b=s.index("function step(state: GrowthState, k = 2)")
s=s[:a]+s[b:]
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]); s=s.replace(x,y)
r("import { dijkstra, graphFromEdges, STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';\nimport type { Way } from '@plat/model';\nimport { commitS3Slice, flatFixture, growthStart, mainRoadsStep, mainRoadStream, s3Slice, traceStep, type GrowthStage, type GrowthState, type Lattice, type S4Output } from","import { dijkstra, graphFromEdges, type LatticePoint } from '@plat/kernel';\nimport { flatFixture, mainRoadsStep, mainRoadStream, s3Slice, traceStep, type GrowthStage, type GrowthState } from")
r("import { leastCourse, leastPerCm, type StepFactor }","import { leastPerCm, type StepFactor }")
r("import { EVEN, twelve } from","import { EVEN, twelve } from")
r("import { deriveToS5, RELIEF_3000 } from './sitefix.js';\nimport { grow, GROUND, insideRing, kernelFor, P, regimesWith, ringDist, type Grown } from","import { EVERY_50_M, handTown } from './hand-town.js';\nimport { deriveToS5, RELIEF_3000 } from './sitefix.js';\nimport { grow, GROUND, insideRing, P, ringDist, type Grown } from")
open(D+'later-fork.test.ts','w').write(s)
open(D+'hand-town.ts','w').write('''// A small even town whose main roads are laid by hand (M0-c-04 S10 and S20): 900 ha of frame, 30 ha inside its one wall, as its last
// stage begins; the tests of the roads that part out in the open read what leaves which of them, and where.
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Way } from '@plat/model';
import { commitS3Slice, flatFixture, growthStart, s3Slice, type GrowthState, type Lattice, type S4Output } from '../../../src/index.js';
import { leastCourse } from '../../../src/siting/wide.js';
import { EVEN } from '../../siting/support.js';
import { GROUND, insideRing, kernelFor, P, regimesWith } from './support.js';

const L1: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 1_000_000 };

function nodeAt(l: Lattice, p: { x: number; y: number }): number {
  const off = (q: { x: number; y: number }): number => Math.hypot(q.x - p.x, q.y - p.y);
  return l.points.reduce((m, q, i) => (off(q) < off(l.points[m]) ? i : m), 0);
}

/** The points of a road at every 50 m from 400 to 1 400 m (cm). */
export const EVERY_50_M = Array.from({ length: 21 }, (_u, k) => 40_000 + 5_000 * k);

/** A hand town whose one main road runs from 40 m outside the wall due east to the frame, its points between the two at the distances `xs` (cm) from the centre. */
export function handTown(xs: readonly number[], spacingM: number): { state: GrowthState; line: LatticePoint[] } {
  const { state, lines } = handRoads([[...xs.map((x) => [x, 0] as const), [150_000, 0]]], spacingM);
  return { state, line: lines[0] };
}

/**
 * The town with a road by hand for each of `roads`, `way:1` on: from 40 m outside the wall, in the direction of its first point from the
 * centre, through its points (cm) to the last, which stands on the frame 1 500 m from the centre.
 */
export function handRoads(roads: readonly (readonly (readonly [number, number])[])[], spacingM: number): { state: GrowthState; lines: LatticePoint[][] } {
  const site = flatFixture(1, { frameAreaHa: 900, walledHa: 30, rings: { walls: 1, outside: 0.12 }, tables: regimesWith('ribbon', 'mainRoadSpacingM.CITY', spacingM, EVEN) });
  const { k } = kernelFor(site);
  const c = commitS3Slice(s3Slice(site), k);
  if (!c.ok) throw new Error(c.detail);
  const { slice, traced } = c.value;
  const { lattice } = slice;
  const lines = roads.map((road, i) => {
    const [x, y] = road[0];
    const at = (cm: number): LatticePoint => P(Math.round((x * cm) / Math.hypot(x, y)), Math.round((y * cm) / Math.hypot(x, y)));
    let out = 0;
    while (insideRing(traced.line, at(out))) out += 100;
    const line = [at(out + 4_000), ...road.map(([px, py]) => P(px, py))];
    const ends = [0, line.length - 1].map((index, e) => ({ index, role: 'junction', ordinal: 0, entity: `junction:${String(2 * i + e)}` }));
    const laid = k.tx(L1, (o) => k.geom.insertChain(o, line, [{ role: 'way', entity: `way:${String(i + 1)}` }], 'mandatory', { knots: ends }));
    if (!laid.ok) throw new Error(laid.detail);
    // Its lattice course, from the town through the nodes nearest its points.
    const through = [at(20_000), ...line.slice(1)].map((p) => nodeAt(lattice, p)).filter((v, j, all) => v !== all[j - 1]);
    const nodes = [through[0]];
    for (let j = 1; j < through.length; j += 1) nodes.push(...(leastCourse(lattice, [through[j - 1]], [through[j]], () => 0)?.nodes ?? []).slice(1));
    return { line, ends, outward: { ordinal: i, nodes: nodes.slice(nodes.findIndex((v) => slice.levelSet.selected[v] === 0) - 1) } };
  });
  const ways = lines.map((_, i) => ({ id: `way:${String(i + 1)}`, class: 'through' }) as unknown as Way);
  const junctions = lines.flatMap((l) => l.ends.map((e) => ({ id: e.entity, vertex: { role: 'junction', entity: e.entity, ordinal: 0 } })));
  const s4 = { gates: [], network: { ways, junctions }, outward: lines.map((l) => l.outward) } as unknown as S4Output;
  return { state: growthStart({ slice, commit: c.value, s4, kernel: k }), lines: lines.map((l) => l.line) };
}
''')
