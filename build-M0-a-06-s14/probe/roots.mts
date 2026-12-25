// roots.mts <plat dir> integrated|spike : the stage roots of seed 1, the rewrites and the demoting ones, the two stage rows' time on the finished arena
const [P, KIND] = [process.argv[2], process.argv[3]];
const hex = (v: any): string => [...v].map((x: number) => (x >>> 0).toString(16).padStart(8, '0')).join('');
let d: any;
if (KIND === 'integrated') d = (await import(`${P}/bench/src/fusion/runs.ts`)).derive('integrated', 1);
else { const C = await import(`${P}/bench/src/site/compose.ts`), F = await import(`${P}/bench/src/site/fixtures.ts`); d = C.deriveSpike(F.fixtureNamed('relief-60'), 1, 'default', 'city'); }
for (const [s, h] of d.model.stageRoots) console.log(KIND, s, hex(h));
console.log(KIND, 'root', hex(d.model.root), 'refusals', d.model.refusals.size, 'bugs', d.report.bugs.length);
console.log('#', 'rewrites', (globalThis as any).__rw ?? 0, 'demoting', (globalThis as any).__dem ?? 0);
const I = await import(`${P}/packages/kernel/src/invariants/index.ts`);
for (const [k, p] of d.model.plats) {
  console.log('#', k, 'pairs', p.slots.pair.top, 'faces', p.slots.face.map((x: any) => x.top).join('/'));
  for (let i = 0; i < 3; i++) { const t0 = performance.now(); const a = I.checkSave(p); const t1 = performance.now(); console.log('#', a.map((r: any) => `${r.name} ${r.holds} ${r.subjects}`).join('; '), (t1 - t0).toFixed(0), 'ms'); }
}
