// check/M0-c-01-close-s9's own probe P5 (spanReachCm) and the picks' steadiness by ordinal.
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
let fails = 0;
const say = (ok: boolean, what: string, extra = '') => { if (!ok) fails += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${extra ? ' — ' + extra : ''}`); };
const REACH = 15000;
const ser = (l: any) => JSON.stringify([[...l.selected].join(''), l.filled, l.landCm2, l.contour, l.contourEdges, l.rings, l.outline, l.smoothPasses]);
for (const width of [6000, 10000, 20000]) for (const x0 of [15000, 25000, 40000]) for (const seed of [3, 4]) {
  const water = { faces: [[{ x: x0, y: -200000 }, { x: x0 + width, y: -200000 }, { x: x0 + width, y: 200000 }, { x: x0, y: 200000 }]], decks: [{ id: 'bridge:0', a: { x: x0, y: 0 }, b: { x: x0 + width, y: 0 } }] };
  const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, water }), { requestedN: 3 });
  const lat = s.lattice; const f = { ...s.field }; const t = s.threshold.t; const clear = lat.costs.reservations.map((r: any) => r.ring);
  const plain = V.levelSet({ ...s.field }, t, { keepClear: clear });
  const set = V.levelSet(f, t, { keepClear: clear, spanReachCm: REACH });
  const x1 = x0 + width;
  // my crossing count: walk the contour, note the bank of every dry vertex, count the changes
  const banks = set.contour.filter((p: any) => p.x < x0 || p.x > x1).map((p: any) => p.x < x0);
  const cross = banks.filter((b: boolean, k: number) => b !== banks[(k + banks.length - 1) % banks.length]).length;
  const banksPlain = plain.contour.filter((p: any) => p.x < x0 || p.x > x1).map((p: any) => p.x < x0);
  const crossPlain = banksPlain.filter((b: boolean, k: number) => b !== banksPlain[(k + banksPlain.length - 1) % banksPlain.length]).length;
  let farLand = 0; let farIn = 0; let wetSel = 0; let wetPlain = 0; let landSame = true; let upriver = 0; let upriverPlain = 0;
  let yMin = Infinity; let yMax = -Infinity;
  for (let i = 0; i < lat.points.length; i += 1) if (lat.water[i] === 0 && set.selected[i] === 1) { yMin = Math.min(yMin, lat.points[i].y); yMax = Math.max(yMax, lat.points[i].y); }
  for (let i = 0; i < lat.points.length; i += 1) {
    const p = lat.points[i];
    if (lat.water[i] === 1) { wetSel += set.selected[i]; wetPlain += plain.selected[i]; if (p.y > yMax + 2000 || p.y < yMin - 2000) { upriver += set.selected[i]; upriverPlain += plain.selected[i]; } continue; }
    if (lat.interior[i] === 1 && plain.selected[i] !== set.selected[i] && s.field.T[i] <= t) landSame = false;
    if (p.x > x1 && set.selected[i] === 1) { farLand += 1; if (L.insideRing(set.outline, p)) farIn += 1; }
  }
  const twoBanks = farLand > 0;
  say(set.rings === 1 && L.ringIsSimple(set.outline) && (!twoBanks || (cross === 2 && farIn === farLand)) && upriver === 0 && landSame, `river ${width / 100} m at x ${x0 / 100} m, seed ${seed}: one ring, ${twoBanks ? 'crossed once at each end, the far bank inside' : 'the town on one bank'}, no water beyond the town's ends`, `rings ${set.rings}, crossings ${cross} (plain ${crossPlain}), far land ${farIn}/${farLand}, wet ${wetSel} (plain ${wetPlain}), wet beyond the town's ends ${upriver} (plain ${upriverPlain})`);
}
// a lake 200 m wide inside the town
for (const seed of [3, 5]) {
  const lake = { faces: [[{ x: 15000, y: -10000 }, { x: 35000, y: -10000 }, { x: 35000, y: 10000 }, { x: 15000, y: 10000 }]], decks: [] };
  const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, water: lake }), { requestedN: 3 });
  const clear = s.lattice.costs.reservations.map((r: any) => r.ring);
  for (const reach of [5000, 15000]) { const set = V.levelSet({ ...s.field }, s.threshold.t, { keepClear: clear, spanReachCm: reach }); say(set.rings === 1 && L.ringIsSimple(set.outline), `a lake 200 m wide, seed ${seed}, reach ${reach / 100} m: one ring`, `rings ${set.rings}`); }
}
// dry fields: byte-identical
for (let seed = 1; seed <= 8; seed += 1) {
  const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30 }));
  const clear = s.lattice.costs.reservations.map((r: any) => r.ring);
  say(ser(V.levelSet({ ...s.field }, s.threshold.t, { keepClear: clear, spanReachCm: REACH })) === ser(V.levelSet({ ...s.field }, s.threshold.t, { keepClear: clear })), `dry seed ${seed}: byte-identical with the reach given`);
}
// picks by ordinal as the land grows
let all = 0; let off = 0;
for (let seed = 1; seed <= 10; seed += 1) {
  const a = L.s3Slice(L.flatFixture(seed, { walledHa: 220 })); const b = L.s3Slice(L.flatFixture(seed, { walledHa: 222 }));
  const bear = (p: any) => Math.atan2(p.at.y, p.at.x) * 180 / Math.PI;
  for (let i = 0; i < Math.min(a.picks.length, b.picks.length); i += 1) { all += 1; if (Math.abs(((bear(a.picks[i]) - bear(b.picks[i]) + 540) % 360) - 180) > 3) off += 1; }
}
console.log(`info picks by ordinal: flat CITY 1-10, 220 -> 222 ha: ${off} of ${all} picks stand at another bearing by more than 3 degrees`);
console.log(fails === 0 ? 'SPAN PROBES: all ok' : `SPAN PROBES: ${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
