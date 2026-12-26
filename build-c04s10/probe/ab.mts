const [root, seedT, fa] = process.argv.slice(2);
const { grow } = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const { flatFixture } = await import(`${root}/packages/layout/src/index.ts`);
const g = grow(flatFixture(Number(seedT), fa ? { frameAreaHa: Number(fa) } : {}));
for (const s of g.growth.stages.slice(1)) console.log(seedT, s.k, 'n', s.count.n, 'c', s.crossings.length, 'short', s.short, JSON.stringify(s.unserved), s.roads.map((r: any) => `${r.forked ? 'F' : r.pick.outside ? 'o' : 'i'}${r.pick.bearingCdeg}<${r.from.way}@${r.from.at.x},${r.from.at.y}`).join(' '));
