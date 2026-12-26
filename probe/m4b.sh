B=/home/user/maps-scratch/batch/mirror-2; T=packages/layout/test/siting; S=packages/layout/src/siting
m(){ bash /home/user/maps-scratch/batch/probe/mut.sh $B "$@"; }
m w-six $S/routes.ts "s.replace('const tree = plazaTree({ ...lattice, long: undefined, graph','const tree = plazaTree({ ...lattice, graph')" $T/wide.test.ts -t "six directions"
m w-pair $S/wide.ts "s.replace('seen.has(v) || pair.get(v) === null ||','seen.has(v) ||')" $T/wide.test.ts -t "middle node is laid"
m w-edge $S/wide.ts "s.replace('interior[v] !== 1 || besideEdge(v)','interior[v] !== 1')" $T/wide.test.ts -t "middle node is laid"
m f-off $S/slice.ts "s.replace('if (tried >= GATE_REDRAWS) continue;','if (tried >= 0) continue;')" $T/fwall.test.ts
m f-heur $S/routes.ts "s.replace('if (target !== null) return perCm * distance(p, target);','if (target !== null) return 1.6 * perCm * distance(p, target);')" $T/fwall.test.ts
m n-half $S/levelset.ts "s.replace('share[i] >= 0.5','share[i] >= 0.4')" $T/span-water.test.ts
m l-stream $S/land.ts "s.replace('if (across === 0 && vary === 0) return null;','')" $T/land.test.ts -t "both strengths"
m l-digest $S/course.ts "s.replace('STANDING_SHARE = 0.7','STANDING_SHARE = 0.75')" $T/land.test.ts -t "both strengths"
m k-limit $S/routes.ts "s.replace('if (search.count >= limit) throw','if (search.count > limit) throw')" $T/gates.test.ts
m k-half $S/routes.ts "s.replace('if (search.count >= limit) throw','if (search.count >= 0.9 * limit) throw')" $T/gates.test.ts
m o-again $S/rounded.ts "s.replace('if (rounded.selected[i] === 0) again = true;','if (rounded.selected[i] === 0) again = false;')" $T/rounded.test.ts -t "relief-60 at CITY"
