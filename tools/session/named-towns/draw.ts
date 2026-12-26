// at a town: runs of water between two chosen banks left out, and the ring drawn coarse
import { spannedWater } from '@@/packages/layout/src/siting/rounded.ts';
import { s3Own } from '@@/packages/layout/test/siting/own-slice.ts';
import { derived, RELIEF_60, solvedField } from '@@/packages/layout/test/siting/support.ts';
for (const seed of process.argv.slice(2).map(Number)) { const s = s3Own(derived(RELIEF_60, seed).slice!); const f = solvedField(s); const sp = spannedWater(f, s.levelSet.selected, 15_000);
  console.log(seed, 'left out', [...sp.keys()].filter((i) => sp[i] === 1 && s.levelSet.selected[i] === 0).length);
  const L = f.lattice; const pts = L.points; const R = 1000; const rows: string[] = [];
  for (let y = R; y >= -R; y -= 50) { let r = ''; for (let x = -R; x <= R; x += 25) { let b = -1, bd = 1e18; const X = x * 100, Y = y * 100; for (let i = 0; i < pts.length; i += 1) { const d = (pts[i].x - X) ** 2 + (pts[i].y - Y) ** 2; if (d < bd) { bd = d; b = i; } } r += Math.abs(x) < 13 && Math.abs(y) < 26 ? 'P' : s.levelSet.selected[b] === 1 ? (L.water[b] === 1 ? '=' : '#') : L.water[b] === 1 ? '~' : '.'; } rows.push(r); } console.log(rows.join('\n')); }
