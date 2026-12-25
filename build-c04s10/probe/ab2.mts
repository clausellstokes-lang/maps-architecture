const [root, seedT, fa, out] = process.argv.slice(2);
const { grow } = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const { flatFixture } = await import(`${root}/packages/layout/src/index.ts`);
const { drawRings } = await import(`${root}/packages/layout/src/fixtures/flat.ts`);
const s0 = flatFixture(Number(seedT)); const rings = { ...drawRings(s0.townKey, s0.rungProfile.stageRows), outside: Number(out) };
const g = grow(flatFixture(Number(seedT), { frameAreaHa: Number(fa), rings }));
const s = g.growth.stages.at(-1);
console.log(seedT, fa, out, 'n', s.count.n, 'c', s.crossings.length, 'short', s.short, JSON.stringify(s.unserved), s.roads.map((r: any) => `${r.forked ? 'F' : r.pick.outside ? 'o' : 'i'}${r.pick.bearingCdeg}<${r.from.way}@${r.from.at.x},${r.from.at.y}`).join(' '));
