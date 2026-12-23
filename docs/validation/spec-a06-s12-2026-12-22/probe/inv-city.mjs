import { writeFileSync } from 'node:fs';
const W = process.cwd();
const A = await import(`${W}/packages/kernel/src/arena/index.ts`);
const I = await import(`${W}/packages/kernel/src/invariants/index.ts`);
const { deriveSpike } = await import(`${W}/bench/src/site/compose.ts`);
const { fixtureNamed } = await import(`${W}/bench/src/site/fixtures.ts`);
A.setDebugAssertions(false);
const [out, fixture, config, ...seeds] = process.argv.slice(2);
const res=[];
for (const seed of seeds.map(Number)) {
  globalThis.__inv = undefined; const t0=Date.now();
  const d = deriveSpike(fixtureNamed(fixture), seed, config, 'city');
  for (const [name, p] of d.model.plats) {
    let rows = 0; for (let r = 0; r < p.slots.role.top; r++) if (p.roles.kind[r] === A.roleIdOf('shape')) rows++;
    const s = I.checkStageEnd(p).find((x) => x.name === 'references-resolve');
    const line = { fixture, config, seed, plat: name, writes: globalThis.__shapeWrites, rows, vertices: p.slots.vertex.live, holds: s.holds, problems: s.problems.filter((x)=>x.includes('shape row')).slice(0,5), ms: Date.now()-t0 };
    res.push(line); console.log(JSON.stringify(line), JSON.stringify(globalThis.__inv));
  }
}
writeFileSync(out, JSON.stringify(res,null,1));
