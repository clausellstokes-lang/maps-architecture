import { L, Sup } from './made.mts';
const { P, EVEN, smallSite, onGround } = Sup;
{ const [x0, deckY, seed] = [10_000, 20_000, 21]; const band = [P(x0, -100_000), P(x0 + 4_000, -100_000), P(x0 + 4_000, 100_000), P(x0, 100_000)];
 const s = L.s3Slice(smallSite(seed, { water: { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, deckY), b: P(x0 + 4_000, deckY) }] }, tables: EVEN }), { requestedN: 3 }); console.log('picks21', JSON.stringify(s.report.river)); }
{ const x0 = 15_000; const band = [P(x0, -100_000), P(x0 + 2_000, -100_000), P(x0 + 2_000, 100_000), P(x0, 100_000)]; const water = { faces: [band], decks: [-10_000, 10_000].map((y, i) => ({ id: `bridge:${i}`, a: P(x0, y), b: P(x0 + 2_000, y) })) };
 const s = L.s3Slice(onGround(smallSite(8, { tables: EVEN, water }), (x: number, y: number) => 500_000 - 0.4 * Math.hypot(Math.min(x, x0), y)), { requestedN: 5 }); console.log('course8', JSON.stringify(s.report.river)); }
