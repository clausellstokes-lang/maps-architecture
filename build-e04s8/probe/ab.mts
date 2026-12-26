import { createHash } from 'node:crypto';
const root = process.argv[2];
const L = await import(`${root}/packages/layout/src/index.ts`);
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const sha = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
const show = (name: string, plat: any, input: any) => {
  const { ribbon: _r, ...rest } = input;
  const r = L.runS6(rest);
  if (!r.ok) { console.log(name, r.code, r.detail); return; }
  const { apart: _a, leftOpen: _o, ...report } = r.value.report as any;
  const o = r.value;
  console.log(name, sha([o.districts, o.seams, o.quarters, o.typing, o.hinterland, o.perimeter, [...o.lineages], { ...o.grow, owner: [...o.grow.owner] }, report, r.warnings]), [0, 1, 2].map((l) => sha([...(K.levelDigest(plat, l) as any)])).join(' '), report.districts);
};
for (let s = 1; s <= 60; s += 1) { const t = T.town(s); show(`town ${s}`, t.plat, t.input); }
for (const s of [1, 2, 4]) { const t = T.cityRun(s); show(`cityRun ${s}`, t.plat, t.input); }
for (const s of [1, 2, 3]) { const t = T.growthRun(s); show(`growthRun ${s} (told of no ribbon)`, t.plat, t.input); }
process.exit(0);
