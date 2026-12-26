// No road of the last stage comes back to the last wall away from its gates (§4.4 S5b; M0-c-04 S20, LINE 5; Q368): on seven towns
// of which a road passed 0 to 29 m from the wall at no gate and turned out again, none now comes nearer than 60 m to it farther than
// 80 m from every gate. Made towns: wall-foot.test.ts.
import { describe, expect, it } from 'vitest';
import { RIVER_BLUEPRINT, type BaseBlueprint } from '../../../src/index.js';
import { deriveThroughS5, RELIEF_60 } from './sitefix.js';
import { ringDist } from './support.js';
import { lastWall, stepped, wallGates } from './towns.js';

describe('the last roads and the foot of the last wall', () => {
  const TOWNS: readonly [string, BaseBlueprint, readonly number[]][] = [['relief-60', RELIEF_60, [6, 16]], ['river', RIVER_BLUEPRINT, [6, 21, 28, 39, 43]]];
  for (const [name, bp, seeds] of TOWNS) {
    for (const seed of seeds) {
      it(`${name} CITY ${String(seed)}`, { timeout: 300_000 }, () => {
        const { bugs, growth } = deriveThroughS5({ ...bp, rings: 'drawn' }, seed, 'default');
        if (growth === undefined) throw new Error(`wall-foot-towns.test: ${bugs.join('; ')}`);
        const wall = lastWall(growth);
        const gates = wallGates(growth);
        const last = growth.stages[growth.stages.length - 1];
        expect([bugs, last.walled, last.unserved]).toEqual([[], false, []]);
        expect(last.roads.length).toBeGreaterThanOrEqual(4);
        for (const r of last.roads) {
          const away = stepped(r.points, false, 500).filter((p) => gates.every((g) => Math.hypot(g.x - p.x, g.y - p.y) > 8_000));
          expect(Math.min(...away.map((p) => ringDist(p, wall))), r.way.id).toBeGreaterThanOrEqual(6_000);
        }
      });
    }
  }
});
