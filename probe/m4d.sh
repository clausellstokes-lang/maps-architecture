B=/home/user/maps-scratch/batch/mirror-2; T=packages/layout/test/siting; S=packages/layout/src/siting
m(){ bash /home/user/maps-scratch/batch/probe/mut.sh $B "$@"; }
m o-again $S/rounded.ts "s.replace('if (rounded.selected[i] === 0) again = true;','if (rounded.selected[i] === 0) again = false;')" $T/rounded.test.ts -t "relief-60 at CITY"
m v-count $S/levelset.ts "s.replace('if (lattice.water[i] === 0) count += selected[i];','count += selected[i];')" $T/levelset.test.ts -t "spans a river"
m v-span $S/rounded.ts "s.replace('for (let w = i; w !== q; w = adjacency[6 * w + d]) out[w] = 1;','')" $T/levelset.test.ts -t "spans a river"
m p-prefix $S/gates.ts "s.replace('  for (let k = 0; k < n; k += 1) {\n    const req','  for (let k = 0; k < n; k += 1) stream.float01();\n  for (let k = 0; k < n; k += 1) {\n    const req')" $T/picks.test.ts
