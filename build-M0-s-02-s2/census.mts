// The refusal census of @plat/tables over one tree (argv[2] = its plat folder).
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
const T = await import(pathToFileURL(root + '/packages/tables/src/index.ts').href);
let lawful = 0, refused = 0, unlawful = 0, accepted = 0, other = 0;
const law = (f: () => unknown): void => { lawful++; try { f(); } catch { refused++; } };
const bad = (f: () => unknown): void => { unlawful++; try { f(); accepted++; } catch (e) { if (!(e instanceof T.TableError)) other++; } };
for (const id of T.TABLE_IDS) law(() => T.loadTable(id));
for (const r of T.BASE_RUNGS) law(() => T.rungProfile(r));
law(() => T.calibratableCensus());
law(() => T.tableView());
const v = T.tableView();
for (const id of T.TABLE_IDS) {
  const t = T.loadTable(id);
  for (const [rk, row] of t.rows) {
    law(() => v.slice(id, 'row', rk));
    for (const [ck] of row) {
      law(() => v.slice(id, 'row', `${rk}/${ck}`));
      for (const f of ['value', 'unit', 'provenance', 'calibratable']) {
        const raw = JSON.parse(JSON.stringify(T.TABLE_SOURCES.get(id)));
        delete raw.rows[rk][ck][f];
        bad(() => T.parseTable(id, raw));
      }
    }
  }
}
bad(() => T.loadTable('nope')); bad(() => v.table('nope'));
console.log(JSON.stringify({ lawful, refused, unlawful, accepted, other }));
