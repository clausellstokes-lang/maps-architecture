const R = `${process.env.ROOT}/packages/layout/`; const L: any = await import(R + 'src/index.ts'); const Sup: any = await import(R + 'test/siting/support.ts'); const P = Sup.P; const H = 152_000;
const RG: any = await import(R + 'src/backbone/route.ts');
const out: string[] = [];
for (let seed = 1; seed <= 30; seed += 1) for (const gap of [4_000, 6_000, 8_000]) { const w = 4_000; const x = 15_000;
 const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20 }, water: { faces: [[P(x, -H), P(x + w, -H), P(x + w, H), P(x, H)]], decks: [0, gap].map((y, i) => ({ id: `bridge:${i}`, a: P(x, y), b: P(x + w, y) })) } }));
 const b = s.report.river.gates.bridge; const r = s.routes.find((q: any) => q.ordinal === 0); const over = b === 'none' ? [] : RG.crossingsOf(RG.routeGraph(s.lattice), r.nodes).map((c: any) => c.deck.id); if (b !== 'none' && over.join() !== b) out.push(`WRONG ${seed} ${gap} ${b} over ${over}`); else out.push(`${seed} ${gap} ${b}`); }
console.log(out.filter((l) => l.startsWith('WRONG')).join('\n'), out.filter((l) => l.endsWith('none')).length, 'none');
const C: any = await import(R + 'test/enceinte/courses.ts'); const Pl: any = await import(R + 'src/enceinte/plane.ts'); const { point, input, TAU } = C;
const bankAt = (y: number): number => 20_000 + 2_000 * Math.sin((TAU * y) / 12_000); const ys = (h: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => -h + (2 * h * i) / n);
const bank = [...ys(60_000, 240).map((y) => point(bankAt(y), y)), point(50_000, 60_000), point(50_000, -60_000)];
const follows = (off: number): any[] => [...ys(45_000, 180).map((y) => point(bankAt(y) - off, y)), ...Array.from({ length: 61 }, (_, i) => Math.PI / 2 + (Math.PI * (i + 1)) / 62).map((a) => point(bankAt(45_000) - off + 60_000 * Math.cos(a), 45_000 * Math.sin(a)))];
const Co: any = await import(R + 'src/enceinte/course.ts');
for (const off of [600, 800, 1200]) { const e = follows(off); for (const apart of [undefined, [{ ring: bank, cm: 1500 }]]) { const c = Co.layCourse(input(e, [0.2, 2.2, 4.1], { ...(apart ? { apart } : {}) })); console.log(off, apart ? 'apart' : '-', 'why' in c ? c.why : [c.line.length, c.held.length, c.line.filter((p: any) => p.x > 10_000).length].join(' ')); } }
