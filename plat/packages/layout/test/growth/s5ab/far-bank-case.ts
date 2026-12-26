// What a river town's last stage keeps of the far bank (M0-c-04 S20, LINE 4): far-bank-towns.test.ts and far-bank-more.test.ts.
import { createHash } from 'node:crypto';
import { expect } from 'vitest';
import type { BaseBlueprint, GrowthStage, GrowthState } from '../../../src/index.js';
import { nodeFinder } from '../../../src/growth/wallside.js';
import { bankOfTown, haOf, partsOf } from './bank-town.js';
import { deriveThroughS5 } from './sitefix.js';
import { insideRing, roleEdges } from './support.js';
import { grownLast, lastEdge } from './towns.js';

/** The town through S5, its walls drawn; a refusal throws. */
export function through(bp: BaseBlueprint, seed: number): GrowthState {
  const { bugs, growth } = deriveThroughS5({ ...bp, rings: 'drawn' }, seed, 'default');
  if (bugs.length > 0 || growth === undefined) throw new Error(`far-bank: ${bugs.join('; ')}`);
  return growth;
}

/** Its last stage is one part but for scraps under 1 000 m², with land beyond the river, streets there, and every node of the part in its outline. */
export function hangsOn(g: GrowthState): void {
  const { set } = lastEdge(g);
  const { points, water } = g.slice.lattice;
  const { own } = bankOfTown(g);
  expect(haOf(g, set.selected, (i) => own[i] === 0)).toBeGreaterThan(1);
  expect(partsOf(g, set.selected).slice(1).filter((ha) => ha > 0.1)).toEqual([]);
  expect(points.filter((p, i) => set.selected[i] === 1 && water[i] === 0 && !insideRing(set.outline, p)).length).toBeLessThanOrEqual(1);
  // Streets of the stage lie there, all of their vertices nearest to dry ground of the far bank.
  const nearest = nodeFinder(g.slice.lattice);
  const edges = roleEdges(g.kernel.plat(g.key), 'way');
  const beyond = grownLast(g).streets.filter((s) => {
    const at = (edges.get(s.way.id) ?? []).flat().map(nearest);
    return at.length > 0 && at.every((i) => i >= 0 && own[i] === 0 && water[i] === 0);
  });
  expect(beyond.length).toBeGreaterThanOrEqual(3);
}

const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
/** The walled stages of a town as one digest: their edges, walls, gates and roads. */
export const walledDigest = (g: GrowthState): string => sha(g.stages.filter((s) => s.walled).map((s: GrowthStage) => [s.boundary?.set.outline, s.wall, s.gates, s.roads.map((r) => r.points)]));
/** The last stage's edge and its roads as one digest. */
export const lastDigest = (g: GrowthState): string => sha([lastEdge(g).set.outline, g.stages[g.stages.length - 1].roads.map((r) => r.points)]);
