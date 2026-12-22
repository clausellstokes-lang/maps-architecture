import { readFileSync, writeFileSync } from 'node:fs';
import { readCellsFile, writeCells, tableText } from './src/bentcut-ng/index.js';
for (const [f, ok] of [['cells-M0-b-05a.json', ['granularity','regimes']], ['cells-M0-c-07a.json', ['interior']]] as const) {
  const cf = readCellsFile(readFileSync(`fn-cells/${f}`,'utf8'), f, ok as never);
  if (typeof cf === 'string') throw new Error(cf);
  for (const id of Object.keys(cf.tables)) { const p=`packages/tables/data/${id}.json`; const w=writeCells(JSON.parse(readFileSync(p,'utf8')), cf.tables[id], cf.provenance, {form:'M-1'}); writeFileSync(p, tableText(w.raw)); console.log(id, w.raw.version, w.changes.length); }
}
