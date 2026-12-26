// The towns of the count, by <kind>:<seed>.
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT } from '@plat/layout';
export const test900 = { size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } };
const R60 = { relief: 'rolling' };
const R3000 = { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }] };
const on = (relief: any): any => ({ ...RIVER_BLUEPRINT, site: { ...relief, river: (RIVER_BLUEPRINT as any).site.river }, terrain: 'base' });
export function blueprint(name: string): any {
  switch (name) {
    case 'flat': return FLAT_BLUEPRINT;
    case 'river': return RIVER_BLUEPRINT;
    case 'r60': return on(R60);
    case 'r60c': return { ...on(R60), river: 'coarse' };
    case 'r3000': return on(R3000);
    case 'rivert': return { ...RIVER_BLUEPRINT, ...test900 };
    case 'r60t': return { ...on(R60), ...test900 };
    case 'r3000t': return { ...on(R3000), ...test900 };
    case 'small': return { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 6 };
    case 'ep20': return { size: { rung: 'CITY', aspect: 1, areaHa: 12 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 220 };
    case 'smallriver': return { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: { inflowBearingCdeg: 27_000, mouth: 'none' } }, terrain: 'base', walledHa: 6 };
    default: throw new Error(name);
  }
}
