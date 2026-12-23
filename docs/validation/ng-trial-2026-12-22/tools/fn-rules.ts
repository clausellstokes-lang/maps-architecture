import { growthRules } from '../packages/layout/src/growth/proposals.js';
import * as T from '@plat/tables';
const v = { table: (id: string) => T.loadTable(id) } as never;
for (const r of ['dense_core', 'walled_rings', 'ribbon']) for (const g of ['TOWN', 'CITY', 'METROPOLIS']) { try { const x = growthRules(v, r, g as never); console.log(process.env.FN_STEP, r, g, 'clearance cm secondary', x.legality.clearanceCm('secondary'), 'lane', x.legality.clearanceCm('lane'), JSON.stringify(Object.fromEntries(Object.entries(x).filter(([, y]) => typeof y === 'number')))); } catch (e) { console.log(r, g, String(e).slice(0, 120)); } }
