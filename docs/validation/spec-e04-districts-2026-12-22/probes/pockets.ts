import { readdirSync } from 'node:fs';
import { load } from './load.js'; import { grow } from './grow2.js'; import { placeSeeds } from './seeds2.js'; import { countLaw, s6DistrictCells } from '@plat/layout';
const c = s6DistrictCells(); const dir = process.argv[2]; const all: any[] = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) { const t = load(dir + '/' + f); if (!t) continue; const g = t.g;
  const ha = g.faces.reduce((s: number, x: any, i: number) => s + (t.claimable[i] ? x.areaCm2 : 0), 0) / 1e8; const law = countLaw(ha); const fl = law.bandHa[0] * 1e8;
  const pl = placeSeeds(g, t.claimable, t.features, law.n, c.rate, fl, 'smallWN');
  const r = grow(pl.seeds, { graph: g, claimable: t.claimable }, t.stream, { bandCm2: [fl, law.bandHa[1] * 1e8], compactnessMin: c.compactnessMin, turnLimit: t.e.turnLimit, leftoverRate: 1, tiers: [1] });
  for (const d of r.grown.filter((x) => x.mergedInto < 0 && x.areaCm2 < fl && x.seed.rate >= 1)) { let setb = 0, strip = 0, wall = 0, water = 0, perim = 0, res = 0, per = 0;
    for (const i of d.faces) { per += g.faces[i].perimeterCm; for (const [j, l] of g.links[i]) { if (d.faces.includes(j)) { per -= l.lengthCm; continue; } if (l.barriers & 256) wall += l.lengthCm; else if (t.claimable[j] && (l.barriers & 2)) setb += l.lengthCm; else if ((g.faces[j].owner ?? '').startsWith('wall_strip')) strip += l.lengthCm; else if (l.barriers & 4) water += l.lengthCm; else if (l.barriers & 16) perim += l.lengthCm; else res += l.lengthCm; } }
    all.push([+(d.areaCm2 / 1e4).toFixed(1), (2 * d.areaCm2 / per / 100).toFixed(1), Math.round(100 * strip / per), Math.round(100 * wall / per), Math.round(100 * setb / per), Math.round(100 * water / per), Math.round(100 * perim / per), Math.round(100 * res / per), f.replace('.json', '')]); } }
all.sort((a, b) => a[0] - b[0]); console.log('m2 | width m | % strip wall setback water perim other'); for (const a of all) console.log(a.join('  '));
