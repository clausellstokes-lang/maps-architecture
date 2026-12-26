import { readKeptArrays } from '/home/user/maps-scratch/waves/check-M0-c-03/base/plat/packages/layout/test/siting/kept-arrays.ts';
const r = readKeptArrays();
console.log(JSON.stringify({ writes: r.writes, moved: r.moved }));
