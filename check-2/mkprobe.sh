D=/home/user/maps-scratch/batch/mirror-check2/packages/layout/test/probec2
mkdir -p "$D"
python3 - <<'PY'
import re
sh=open('/home/user/maps-architecture/plat/packages/layout/test/siting/shore.test.ts').read()
cl=open('/home/user/maps-architecture/plat/packages/layout/test/siting/clear.test.ts').read()
base=open('/home/user/maps-scratch/batch/base-plat/packages/layout/test/siting/shore.test.ts').read()
D='/home/user/maps-scratch/batch/mirror-check2/packages/layout/test/probec2/'
rec=lambda s: s[s.index('const river = (x0'):s.index("describe('a slice with no gate beside a shore")]
imp='''import { appendFileSync, writeFileSync } from 'node:fs';
import { it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { s3Slice, type Site, type SliceOptions } from '../../src/index.js';
import { digestOf, P, smallSite as real } from '../siting/support.js';
const flag = { nobank: false, rings: false };
const onLand = (seed: number, o: Parameters<typeof real>[1] = {}): Site => real(seed, { ...o, ...(flag.rings ? { rings: { walls: 2 as const, growth: 1.6 } } : {}) });
vi.mock('../../src/siting/bank.js', async (o) => { const r = await o<any>(); return { ...r, bankOf: (...a: any[]) => (flag.nobank ? { bank: null, later: null } : r.bankOf(...a)) }; });
'''
b=rec(base).replace('const RECORDED','const OLD').split('const OLD')[1]
b='const OLD'+b
# strip dangling doc comment
open(D+'dig.test.ts','w').write(imp+rec(sh)+b+'''
it('d', { timeout: 900_000 }, () => {
  const out = '/home/user/maps-scratch/batch/check-2/dig.tsv'; writeFileSync(out, '');
  RECORDED.forEach((r, i) => {
    const o = OLD[i]; if (o.name !== r.name) throw new Error('names');
    flag.nobank = false; flag.rings = false; const site = r.site(); const now = s3Slice(site, r.opts);
    flag.rings = true; const ro = digestOf(s3Slice(r.site(), r.opts));
    flag.nobank = true; const old = digestOf(s3Slice(r.site(), r.opts));
    flag.rings = false; const nb = digestOf(s3Slice(r.site(), r.opts));
    appendFileSync(out, [r.name, 'new', digestOf(now) === r.digest, 'oldrings+nobank=base', old === o.digest, 'oldrings alone=base', ro === o.digest, 'nobank alone=new', nb === r.digest, now.gates.length, site.land.stagesHa.map((h) => h.toFixed(2)).join('+'), JSON.stringify(now.report.river?.rivers), now.bank !== null].join('\\t') + '\\n');
  });
});
''')
# clear scan: reuse the test file's own helpers with describes/its neutralised
c=cl.replace("import { describe, expect, it } from 'vitest';","import { it, vi } from 'vitest';\nconst expect: any = () => ({}); const describe: any = () => undefined;")
c+='''
import { appendFileSync, writeFileSync } from 'node:fs';
const [lo, hi, fam] = process.env.SCAN!.split(':');
it('scan', { timeout: 3_600_000 }, () => {
  const out = `/home/user/maps-scratch/batch/check-2/scan-${fam}-${lo}.tsv`; writeFileSync(out, '');
  for (let seed = +lo; seed <= +hi; seed += 1) {
    let s: S3Slice | undefined; let err = '';
    if (fam === 'flat') s = s3Slice(smallSite(seed, { frameAreaHa: 30, walledHa: 6 }));
    else { const r = runBase(SMALL_RIVER, seed, { kind: 'all' }); s = r.model.data.get('s3.slice') as S3Slice; if (r.model.data.get('s3.commit') === undefined) err = 'nocommit'; }
    if (s === undefined) { appendFileSync(out, `${seed}\\tNOSLICE\\n`); continue; }
    const f = solvedField(s); const own = levelSet(f, s.threshold.t); const j = judged(s, s.plaza.ring); const ra = roundedAlone(s);
    const a = againstPlaza({ ...s, levelSet: own });
    const without = j.filter((i) => own.selected[i] !== 1);
    const L = s.lattice; const wet = (i: number): boolean => [0,1,2,3,4,5].some((d) => L.water[L.adjacency[6*i+d]] === 1);
    const up = (t: readonly number[]): boolean => t.some((v) => t.includes(L.adjacency[6 * v]) && t.includes(L.adjacency[6 * v + 1]));
    const hold = (t: readonly number[]): boolean => { const tri = t.map((v) => L.points[v]); return tri.some((p) => inClosed(s!.plaza.ring, p)) || s!.plaza.ring.some((p) => inClosed(tri, p)); };
    const br = (c: any): number => without.length === 0 ? 0 : judged(s!, s!.plaza.ring, c).filter((i) => own.selected[i] !== 1).length;
    appendFileSync(out, [seed, without.length, a.contourIn, a.inside, +a.clear, lacks(s, ra.selected), +againstPlaza({ ...s, levelSet: ra }).clear, own.filled, +(s.levelSet.landCm2 === s.threshold.landCm2), +(s.levelSet.landCm2 === Math.max(s.threshold.landCm2, j.length * L.cellAreaCm2)), j.length, Math.round(s.threshold.landCm2 / L.cellAreaCm2), without.filter(wet).length, +L.reservedNodes.some((i) => L.water[i] === 1), br(up), br(hold), s.site.land.stagesHa[0], err].join('\\t') + '\\n');
  }
});
'''
open(D+'scan.test.ts','w').write(c)
PY
