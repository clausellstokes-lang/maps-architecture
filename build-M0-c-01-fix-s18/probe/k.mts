import { readFileSync } from 'node:fs'; import { town } from './town.mts';
for (const o of JSON.parse(readFileSync('/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/farwalls.json', 'utf8'))) { const s = town(o).bare; const c = s.routes.filter((r: any) => r.ordinal !== 0 && r.nodes.some((v: number) => s.bank.own[v] === 0)).map((r: any) => r.ordinal); if (c.length) console.log(JSON.stringify(o), c); }
console.log('done');
