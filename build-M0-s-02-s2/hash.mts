import { pathToFileURL } from 'node:url';
const T = await import(pathToFileURL(process.argv[2] + '/packages/tables/src/index.ts').href);
console.log(T.tableView().hash.map((x: number) => (x >>> 0).toString(16).padStart(8, '0')).join(''), T.calibratableCensus().length);
for (const id of ['granularity', 'interior', 'cut']) console.log(id, T.loadTable(id).version, T.loadTable(id).hash.map((x: number) => (x >>> 0).toString(16).padStart(8, '0')).join(''));
