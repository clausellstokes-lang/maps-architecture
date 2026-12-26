// does an INSERTION reach rewalk's one-vertex question? an L2 chain that divides an L2 face in which an L3 or L4 ring touches the face's own boundary at one vertex
import { T, put, problems, rng } from './lib.mts';
const st: any = {}; const bump = (k: string) => { st[k] = (st[k] ?? 0) + 1; };
for (let s = 0; s < 3000; s++) { const r = rng(s + 1), int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1)); const p = T.framed(); const y0 = int(1500, 2500), y1 = int(1500, 2500); put(p, [[0, y0], [4000, y1]], 'A', 1); const x = int(800, 3200), y = Math.round(y0 + (y1 - y0) * x / 4000), u = r() < .5 ? 1 : -1; const l = int(3, 4);
  if (!put(p, [[x, y], [x + int(-300, 300), y + u * int(200, 400)], [x + int(-300, 300), y + u * int(200, 400)]], 'r', l, 'invisible', true).ok) { bump('ring'); continue; } const x2 = x + (r() < .5 ? -1 : 1) * int(320, 700); const c = put(p, [[x2, y0 + (y1 - y0) * x2 / 4000], [x2 + int(-60, 60), u > 0 ? 4000 : 0]], 'c', int(1, 2)); bump(c.ok ? (problems(p).length ? 'BAD ' + problems(p)[0].replace(/\d+/g, '#') : 'ok') : c.code + ' ' + c.detail.replace(/-?\d+(\.\d+)?/g, '#').slice(0, 80)); }
console.log(JSON.stringify(st, null, 1));
