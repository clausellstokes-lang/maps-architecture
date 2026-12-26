B=/home/user/maps-scratch/batch/mirror-build; T=packages/layout/test/siting; S=packages/layout/src/siting
m(){ bash /home/user/maps-scratch/batch/probe/mut.sh $B "$@"; }
m p-prefix $S/gates.ts "s.replace('PICK_JITTER * draw(','PICK_JITTER * (1 + n / 4) * draw(')" $T/picks.test.ts
m p-draws $S/gates.ts "s.replace('length: 360','length: 361')" $T/picks.test.ts
m p-degree $S/gates.ts "s.replace('* draw(bearing[c])','* draw((c * 100) % 36_000)')" $T/picks.test.ts
m p-dry $S/slice.ts "s.replace('g !== null && inWater(lattice, g.at));','g !== null && (inWater(lattice, g.at) || lattice.water[g.edge[0]] + lattice.water[g.edge[1]] > 0));')" $T/picks.test.ts
m p-head $S/slice.ts "s.replace('let k = b.gates.findIndex((g) => g !== null && inWater(lattice, g.at));','let k = -1;')" $T/picks.test.ts
m s-span $S/levelset.ts "s.replace('had.span === span && ','')" $T/selection.test.ts -t "answers as on"
m s-round $S/levelset.ts "s.replace('  } else if (span !== undefined) filled','  }\n  if (opts.spanReachCm !== undefined) filled').replace('chosen.pockets, span, clear','chosen.pockets, opts.spanReachCm, clear')" $T/selection.test.ts -t "answers as on"
m v-spread $S/levelset.ts "s.replace('    if (ru > t || selected[u] === 1) continue;','    if (ru > 0 || selected[u] === 1) continue;')" $T/levelset.test.ts
m g-length $S/slice.ts "s.replace('if (points.length !== slice.gates.length) return','if (points.length < slice.gates.length) return')" $T/moved-gates.test.ts
m r-own $S/routes.ts "s.replace('out = leastCourse(lattice, [from], [own], toOwn.h, outside);','out = null as Course | null;')" $T/radius.test.ts
m r-none $S/routes.ts "s.replace('if (out === null) out = leastCourse(lattice, [from], rimNodes(lattice), toAny.h, outside);','')" $T/radius.test.ts
