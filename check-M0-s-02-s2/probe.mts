import { parseTable, loadTable, TABLE_IDS, TABLE_SOURCES, calibratableCensus, TableError } from '/home/user/maps-scratch/waves/check-M0-s-02-s2/m1/plat/packages/tables/src/index.js';
import { handOverProblems, V1, OWN_CELLS } from '/home/user/maps-scratch/waves/check-M0-s-02-s2/m1/plat/packages/tables/test/data/handover.js';
import { describe, it } from 'vitest';
const cp = (x: unknown): any => JSON.parse(JSON.stringify(x));
const p = (id: any, from: unknown, f: (r: any) => void, v?: number): string => { const r = cp(from); if (v) r.version = v; f(r.rows); return JSON.stringify(handOverProblems(parseTable(id, r))); };
describe('p', () => it('p', () => {
  const S = (id: string) => TABLE_SOURCES.get(id as any);
  const n = () => undefined;
  for (const id of TABLE_IDS) console.log('shipped', id, loadTable(id).version, JSON.stringify(handOverProblems(loadTable(id))));
  console.log('base v1 interior', p('interior', V1.interior, n), '| v1 cells, version 2, no own cells', p('interior', V1.interior, n, 2));
  console.log('shipped cells at version 1', p('interior', S('interior'), n, 1));
  console.log('shipped, run item to version 3', p('interior', S('interior'), n, 3));
  console.log('v3 a share re-signed', p('interior', S('interior'), (r) => Object.assign(r.poor['shares.court'], { value: 0.36, provenance: 'M-1 2027-02-01' }), 3));
  for (const b of Object.keys(OWN_CELLS.interior)) {
    console.log(b, 'turned', p('interior', S('interior'), (r) => (r[b].laneFallsToAlley.value = !r[b].laneFallsToAlley.value), 3), 'lost', p('interior', S('interior'), (r) => delete r[b].laneFallsToAlley, 3),
      'cal', p('interior', S('interior'), (r) => (r[b].laneFallsToAlley.calibratable = true), 3), 'note', p('interior', S('interior'), (r) => (r[b].laneFallsToAlley.note = 'x'), 3));
  }
  const x = { value: 1, unit: 'm', provenance: 'M-1 2026-12-25', calibratable: false };
  console.log('rich.extra', p('interior', S('interior'), (r) => (r.rich.extra = x)));
  console.log('settings.laneFallsToAlley', p('interior', S('interior'), (r) => (r.settings.laneFallsToAlley = { ...x, value: true, unit: 'none', provenance: 'own' })));
  console.log('new row', p('interior', S('interior'), (r) => (r.toString = { laneFallsToAlley: { ...x } })));
  console.log('constructor cell', p('interior', S('interior'), (r) => (r.rich.constructor = { ...x })));
  console.log('granularity.poor.laneFallsToAlley', p('granularity', S('granularity'), (r) => (r.poor.laneFallsToAlley = { ...x })));
  console.log('cut frontageFactor by c-07b', p('cut', S('cut'), (r) => Object.assign(r.arc.frontageFactor, { value: 2, provenance: 'M-1 2027-02-01' }), 3), 'signed own', p('cut', S('cut'), (r) => (r.arc.frontageFactor.provenance = 'own'), 3));
  // LINE 1's mutant: one provenance left as it was
  for (const b of ['poor', 'modest', 'prosperous', 'rich']) console.log('depth prov', b, p('granularity', S('granularity'), (r) => (r[b].depthM.provenance = 'architecture 2026-09-25')));
  // the refusal census over both trees: every cell read, every cell broken four ways
  const cen = (src: (id: string) => any) => { let ok = 0, bad = 0, ref = 0, let1 = 0;
    for (const id of TABLE_IDS) { try { const t = parseTable(id, cp(src(id))); ok++; for (const [r, row] of t.rows) for (const [c] of row) { try { t.cell(r, c); ok++; } catch { bad++; } } } catch { bad++; }
      for (const r of Object.keys(src(id).rows)) for (const c of Object.keys(src(id).rows[r])) for (const k of ['value', 'unit', 'provenance', 'calibratable']) { const y = cp(src(id)); delete y.rows[r][c][k]; try { parseTable(id, y); let1++; } catch (e) { if (e instanceof TableError) ref++; else let1++; } } }
    return { lawfulRead: ok, lawfulRefused: bad, unlawfulRefused: ref, unlawfulPassed: let1 }; };
  console.log('census before', JSON.stringify(cen((id) => V1[id] ?? S(id))), 'after', JSON.stringify(cen(S)), 'calibratable', calibratableCensus().length);
}));
