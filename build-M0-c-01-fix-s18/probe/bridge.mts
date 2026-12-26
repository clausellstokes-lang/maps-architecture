// why no bridge / what each deck does
import { town, L } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const B: any = await import(`${ROOT}/packages/layout/src/siting/bank.ts`);
const o = JSON.parse(process.argv[2]); const t = town({ ...o, upTo: 'S3' }); const s = t.bare; const bank = s.bankLater ?? s.bank;
const Sup: any = await import(`${ROOT}/packages/layout/test/siting/support.ts`);
const l = Sup.unlaid(s); const h = (a: any, b: any): number => Math.hypot(a.x - b.x, a.y - b.y);
for (const [name, bk] of [['first', s.bank], ['later', s.bankLater]] as const) { if (!bk) continue;
 const q = name === 'first' ? B.quayCm(s.site, 1, bk.between) : B.quayCm(s.site, B.lastWalled(s.site), false);
 const view = B.walledView(l, bk, q); const front = name === 'first' ? B.frontOf(view, s.pickSet) : B.lastFront(s.site, l, bk).front;
 console.log(name, 'quay', q, 'front', front.length);
 for (const d of l.costs.water.decks) { const m = [d.a, d.b].map((e: any) => Math.round(Math.min(...front.map((u: number) => h(l.points[u], e))) / 100)); if (Math.min(...m) < 400) console.log(d.id, 'front nearest to its ends (m)', m, 'len', Math.round(h(d.a, d.b) / 100)); }
}
