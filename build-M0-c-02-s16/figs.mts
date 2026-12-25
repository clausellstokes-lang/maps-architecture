const PLAT = process.argv[2]; const D = '/home/user/maps-architecture/plat/packages/layout/test/enceinte/';
const H: any = await import(`${D}courses.ts`); const C: any = await import(`${PLAT}/packages/layout/src/enceinte/course.ts`);
const only = process.argv[3];
const show = (n: string, i: any) => { if (only && !n.includes(only)) return; const t = Date.now(); const c = C.layCourse(i); console.log(n, 'why' in c ? c.why : `${c.line.length} pts min ${Math.min(...c.line.map((p: any, k: number) => H.gap(p, c.line[(k + 1) % c.line.length]))).toFixed(1)} held ${JSON.stringify(c.held)} shores ${c.shores?.length}`, Date.now() - t, 'ms'); };
for (const n of H.SHORES) show(n, H.shoreEdge(n));
for (const n of [...H.CUT, ...H.STORED]) show(n, H.stored(n));
