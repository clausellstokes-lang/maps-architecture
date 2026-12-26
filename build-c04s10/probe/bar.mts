const [root, a, b] = process.argv.slice(2);
const { grow } = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const { violations } = await import(`${root}/packages/layout/test/growth/s5ab/checks.ts`);
const { flatFixture } = await import(`${root}/packages/layout/src/index.ts`);
for (let s = Number(a); s <= Number(b); s++) { try { const g = grow(flatFixture(s)); for (const v of violations(g)) console.log(v); for (const x of g.growth.stages) if (x.trace !== null && x.trace.traced.report.course?.laid !== true) console.log(s, 'not on course', x.trace.traced.report.course?.why); } catch (e) { console.log(s, String(e).slice(0, 200)); } }
console.log('done', a, b);
