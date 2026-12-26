const R = `/home/user/maps-architecture/plat/packages/layout/`;
const C: any = await import(R + 'test/enceinte/courses.ts'); const Co: any = await import(R + 'src/enceinte/course.ts');
const { point, input } = C;
export const fingered = (long: number, wide: number, tip = wide, n = 180): any[] => {
  const r = 60_000; const half = Math.asin(wide / 2 / r); const out: any[] = [];
  for (let i = 1; i < n; i += 1) { const a = half + ((2 * Math.PI - 2 * half) * i) / n; out.push(point(r * Math.cos(a), r * Math.sin(a))); }
  const x0 = r * Math.cos(half);
  return [point(x0, wide / 2), ...out, point(x0, -wide / 2), point(x0 + long, -tip / 2), point(x0 + long, tip / 2)];
};
const far = [{ ring: [point(90_000, -60_000), point(99_000, -60_000), point(99_000, 60_000), point(90_000, 60_000)], cm: 1500 }];
for (const [long, wide, tip] of [[6000, 500, 500], [7000, 500, 500], [8000, 500, 500], [9000, 500, 500], [9000, 500, 3000], [6000, 500, 3000], [6000, 500, 1500],[9000, 500, 1500], [12000, 500, 500], [15000, 500, 1500]] as const) for (const apart of [undefined, far]) for (const gates of [[1.5, 3.4], [0, 1.5, 3.4]]) {
  const e = fingered(long, wide, tip); const base = input(e, [1.5, 3.4]);
  const streets = gates.length === 3 ? [...base.streets, { at: point(60_000 + long, 0), line: [point(45_000, 0), point(75_000 + long, 0)] }] : base.streets;
  const c = Co.layCourse(input(e, [], { streets, ...(apart ? { apart } : {}) }));
  console.log(long, wide, tip, apart ? 'apart' : '-', gates.length, 'why' in c ? c.why : ['maxx', Math.max(...c.line.map((p: any) => p.x)), 'n', c.line.length, c.gates.every((g: any) => c.line.some((p: any) => p.x === g.x && p.y === g.y)), JSON.stringify(c.held)].join(' '));
}
