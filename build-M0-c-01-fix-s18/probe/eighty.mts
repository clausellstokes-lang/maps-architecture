import { createHash } from 'node:crypto';
const C: any = await import(`${process.env.ROOT}/packages/layout/test/enceinte/courses.ts`); const d = createHash('sha256');
for (const n of C.STORED) { const c = C.stored(n); for (let q = 1; q <= 8; q += 1) { const r = C.laid({ ...c, edge: C.nudged(c.edge, q) }); d.update(JSON.stringify([r.line, r.gates, r.crossings, r.held])); } } console.log(d.digest('hex').slice(0, 16));
