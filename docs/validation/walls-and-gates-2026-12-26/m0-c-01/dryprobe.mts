// onDryGround on made waters: the three places it falls back to, and that a clear place is the nearest.
import { onDryGround } from '../../packages/layout/src/siting/plaza.ts';
import { segD2 } from '../../packages/layout/src/enceinte/plane.ts';
const box = (x0: number, y0: number, x1: number, y1: number) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
const sq = { ring: box(-3000, -3000, 3000, 3000), areaCm2: 3.6e7, compactness: 1, vertices: 4 } as any;
const frame = box(-1e6, -1e6, 1e6, 1e6) as any;
const show = (name: string, faces: any[], decks: any[], cm: number[], deck = 7500) => { const t = Date.now(); const r = onDryGround(sq, { faces, decks } as any, frame, cm, deck).ring; let g = Infinity; for (const f of faces) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) g = Math.min(g, segD2(r[k], r[(k + 1) % 4], f[i], f[(i + 1) % 4])); console.log(name, 'moved', (r[0].x + 3000) / 100, (r[0].y + 3000) / 100, 'gap m', (Math.sqrt(g) / 100).toFixed(2), 'same object', r === sq.ring, Date.now() - t, 'ms'); };
show('river to the east at 5 m', [box(3500, -9e5, 9000, 9e5)], [], [2500]);
show('dry strip 80 m wide between two rivers (needs 60 + 2x25)', [box(2000, -9e5, 9e4, 9e5), box(-9e4, -9e5, -6000, 9e5)], [], [2500, 2500]);
const many = Array.from({ length: 80 }, (_, i) => ({ a: { x: 3500, y: -4e4 + i * 1000 }, b: { x: 9000, y: -4e4 + i * 1000 } }));
show('decks all along the bank, each 200 m deck law', [box(3500, -9e5, 9000, 9e5)], many, [2500], 45000);
show('water all round', [box(-9e4, -9e4, 9e4, 9e4)], [], [2500]);
show('two moves as short', [box(-1000, -1000, 1000, 1000)], [], [2500]);
