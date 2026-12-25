const [root, s] = process.argv.slice(2);
const { grow } = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const { violations } = await import(`${root}/packages/layout/test/growth/s5ab/checks.ts`);
const { flatFixture } = await import(`${root}/packages/layout/src/index.ts`);
try { const g = grow(flatFixture(Number(s), { frameAreaHa: 240, walledHa: Number(process.argv[4]), rings: { walls: 2, growth: 1.6 } })); const q = g.growth.stages[2]; console.log(s, violations(g), q.boundary?.capped, q.boundary?.addedCm2, q.count.n, q.crossings.length, q.picks.length, q.short, JSON.stringify(q.unserved)); } catch (e) { console.log(s, String(e).slice(0, 200)); }
