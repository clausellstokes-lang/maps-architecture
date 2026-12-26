import { flatFixture, s3Slice, resettleT } from '@plat/layout';
const T: any = (globalThis as any).__T = { on: 1 };
const river = (x0: number, w: number, decks: [number, number][] = [[0, w]]) => ({ faces: [[{ x: x0, y: -150000 }, { x: x0 + w, y: -150000 }, { x: x0 + w, y: 150000 }, { x: x0, y: 150000 }]], decks: decks.map(([y, l], i) => ({ id: `bridge:${i}`, a: { x: x0, y }, b: { x: x0 + l, y } })) });
const med = (l: number[]) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)];
const say = (name: string, water: any, opts: any, limit: number, sl: any = {}) => {
  T.limitM = limit; const t0 = performance.now();
  try {
    const site = flatFixture(3, { frameAreaHa: 900, walledHa: 100, water, ...opts }); const s: any = s3Slice(site, sl); const o = s.levelSet.outline; const x0 = water.faces[0][0].x;
    const side = o.filter((p: any) => x0 - p.x < 9000 && Math.abs(p.y) < 40000).map((p: any) => (x0 - p.x) / 100);
    const far = o.filter((p: any) => p.x > x0).length; const lat = s.lattice; const across = (r: any) => r.nodes.some((v: number) => lat.points[v].x > x0);
    console.log(name, '| bound', s.bank?.rivers.map((r: any) => r.widthCm / 100) ?? null, '| n', s.nLand, '->', s.n, 'gates', s.gates.length, 'bridge', s.bridgeGate, 'front', s.frontShare?.toFixed(3), '| least', side.length ? Math.min(...side) : null, 'med', side.length ? med(side) : null, 'beyond', far, '| land', (s.levelSet.landCm2 / 1e8).toFixed(2), '/', site.land.stagesHa[0], '| cross', s.routes.filter(across).map((r: any) => r.ordinal), 'gatesNear', s.gates.filter((g: any) => x0 - g.at.x < 6000 && g.at.x < x0).map((g: any) => g.ordinal), Math.round(performance.now() - t0) + 'ms');
  } catch (e) { console.log(name, 'THROWN', String((e as Error).message).slice(0, 200)); }
};
const one = { rings: { walls: 1 } }, two = { rings: { walls: 2, growth: 2.5 } };
say('60m one wall', river(15000, 6000), one, 20); say('60m two walls', river(15000, 6000), two, 20); say('60m limit 70', river(15000, 6000), one, 70);
say('18m limit 15', river(15000, 1800), one, 15); say('30 at 30', river(15000, 3000), one, 30); say('30 at 30.01', river(15000, 3000), one, 30.01);
say('no deck', river(15000, 3000, []), one, 40); say('requested 5', river(15000, 6000), one, 20, { requestedN: 5 }); say('centre at 60 m', river(6000, 6000), one, 20); say('centre at 60 m two', river(6000, 6000), two, 20);
const f = river(15000, 6000); f.faces.push([{ x: 24000, y: -20000 }, { x: 26000, y: -20000 }, { x: 26000, y: 20000 }, { x: 24000, y: 20000 }] as any); f.decks.push({ id: 'bridge:1', a: { x: 15000, y: 30000 }, b: { x: 21000, y: 30000 } }); say('pond behind', f, one, 20);
for (const x of [6500, 7000, 7500, 8000, 9000, 10000]) for (const [n, r] of [['one', one], ['two', two]] as const) { (globalThis as any).__PLAZA = undefined; say(`centre at ${x / 100} m ${n}`, river(x, 6000), r, 20); if ((globalThis as any).__PLAZA) console.log('   plaza to bank', (globalThis as any).__PLAZA); }
