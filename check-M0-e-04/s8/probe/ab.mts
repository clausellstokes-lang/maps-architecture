// ab.mts <plat root> -> one line a fixture: S6 on towns that are told of no ribbon, its whole output digested (the checker's own).
import { createHash } from 'node:crypto';
const root = process.argv[2];
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const dig = (x: unknown): string => createHash('sha256').update(JSON.stringify(x, (_k, v) => (v instanceof Map ? [...v] : ArrayBuffer.isView(v) ? Array.from(v as any) : v))).digest('hex').slice(0, 16);
const owners = (p: any): string[] => { const o: string[] = []; for (let f = 0; f < p.slots.face[1].top; f += 1) if (K.isFaceLive(p, 1, f)) { const h = p.faces[1].owner[f]; o.push(h >= 0 ? K.idOf(p, h) : ''); } return o; };
const one = (name: string, make: () => { plat: any; input: any }): void => {
  try {
    const t = make();
    const { ribbon: _r, loose: _l, ...input } = t.input;
    const out = T.s6Run(input);
    const { apart: _a, leftOpen: _o, ...report } = out.report;
    console.log(`${name}\t${dig([out.districts, out.seams, out.quarters, out.typing, out.perimeter, out.hinterland, out.lineages, out.grow, report])}\t${dig(owners(t.plat))}\t${String(out.districts.length)} districts, nd ${String(out.report.nd)}, walls ${String((input.walls ?? []).length)}`);
  } catch (e) { console.log(`${name}\tTHREW ${String(e).slice(0, 200)}`); }
};
for (let s = 1; s <= 60; s += 1) one(`town ${String(s)}`, () => T.town(s));
for (const s of [1, 2, 3, 4]) one(`cityRun ${String(s)}`, () => T.cityRun(s));
for (const s of [1, 2, 3]) one(`growthRun ${String(s)} (ribbon not told)`, () => T.growthRun(s));
process.exit(0);
