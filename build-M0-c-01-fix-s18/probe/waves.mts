const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat'; const R = `${ROOT}/packages/layout/`;
const C: any = await import(R + 'test/enceinte/courses.ts'); const Co: any = await import(R + 'src/enceinte/course.ts'); const Pl: any = await import(R + 'src/enceinte/plane.ts');
const { point, input, sidesOf } = C;
const SPAN = 60_000;
export const made = (amp: number, period: number, off: number) => {
  const X = 20_000; const bankAt = (y: number): number => X + amp * Math.sin((2 * Math.PI * y) / period);
  const ys = Array.from({ length: 241 }, (_, i) => -SPAN + (2 * SPAN * i) / 240);
  const bank = [...ys.map((y) => point(bankAt(y), y)), point(X + 30_000, SPAN), point(X + 30_000, -SPAN)];
  const h = 45_000; const fy = Array.from({ length: 181 }, (_, i) => -h + (2 * h * i) / 180);
  // a round back
  const back = Array.from({ length: 61 }, (_, i) => { const a = Math.PI / 2 + (Math.PI * (i + 1)) / 62; return point(bankAt(h) - off + 0 + 60_000 * Math.cos(a) * 1, h * Math.sin(a)); });
  const edge = [...fy.map((y) => point(bankAt(y) - off, y)), ...back];
  return { bank, edge, bankAt };
};
const nearest = (line: any[], bank: any[]): number => { let m = Infinity; for (const [a, b] of sidesOf(line)) for (const [u, v] of sidesOf(bank)) m = Math.min(m, Pl.segD2(a, b, u, v)); return Math.sqrt(m); };
for (const [amp, period, off] of [[1000, 12000, 3000], [2000, 12000, 3000], [1000, 12000, 600]] as const) {
  const { bank, edge } = made(amp, period, off);
  for (const rise of [0, 10]) for (const apart of [undefined, [{ ring: bank, cm: 1500 }]]) {
    const height = rise === 0 ? () => 0 : (p: any) => Math.max(0, Math.min(rise, ((p.x - 14_000) / 6_000) * rise));
    const gates = [0.2, 2.2, 4.1]; const c = Co.layCourse(input(edge, gates, { height, ...(apart ? { apart } : {}) }));
    console.log(amp, off, 'rise', rise, apart ? 'apart' : '-', 'why' in c ? c.why : [Math.round(nearest(c.line, bank)), 'edge', Math.round(nearest(edge, bank)), 'pts', c.line.length, JSON.stringify(c.held)].join(' '));
  }
}
