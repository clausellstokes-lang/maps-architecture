import sys
B='/home/user/maps-scratch/waves/build-a06s15/'
M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s15/plat/packages/kernel/test/tx/'
name=sys.argv[1]
h=open(B+'head.ts').read()
h="import { appendFileSync } from 'node:fs';\nconst say = (...a: unknown[]): void => appendFileSync('"+B+name+".out', a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\\n');\n"+h
common=r'''
const lay = (p: Plat, [points, entity, level, closed]: Chain) => batch(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role: ROLE, entity }], 'mandatory', closed === true ? { closed } : {}));
const show = (z: Plat): string => contentPrint(z).split('\n').filter((s) => !/ (0|4000),(0|4000)/.test(s)).join('\n');
/** lays both, removes gone; compares the level-l digest with and without what is finer than l */
const twin = (tag: string, chains: readonly Chain[], l: number, gone: readonly string[], loud = true): string => {
  const p = framed(); const q = framed();
  for (const c of chains) { const r = lay(p, c); if (!r.ok) { const why = `laying ${c[1]} ${r.detail.replace(/-?\d+/g, '#')}`; if (loud) say(tag, 'laying', c[1], r.detail); return why.slice(0, 140); } if (c[2] <= l) lay(q, c); }
  if (JSON.stringify(recomputeLevelDigest(p, l as Level)) !== JSON.stringify(recomputeLevelDigest(q, l as Level))) return 'laid unequal';
  let out = 'ok';
  for (const e of gone) { const lv = (chains.find((c) => c[1] === e) as Chain)[2];
    const before = show(p);
    const r = remove(p, lv, e); const s = lv <= l ? remove(q, lv, e) : r;
    const eq = !r.ok || !s.ok || JSON.stringify(recomputeLevelDigest(p, l as Level)) === JSON.stringify(recomputeLevelDigest(q, l as Level));
    const bad = r.ok ? [...allProblems(p), ...hardProblems(checkCI(p))] : [];
    if (loud || !eq || bad.length) say(tag, e, r.ok, r.detail, 'moved', r.ok ? movedTo(p, r.record as CommitRecord) : '', r.record?.warnings, '| without', s.ok, s.detail, s.ok ? movedTo(q, s.record as CommitRecord) : '', 'digest equal', eq, bad);
    if (!eq) say(JSON.stringify(chains), gone, '\n', before, '\n----- after\n', show(p), '\n----- without\n', show(q));
    if (bad.length) return 'bad'; if (!eq) return 'unequal'; if (!r.ok) return 'refused' + (s.ok ? '' : ' both');
    if ((r.record?.warnings.find((w) => w.code === 'W_ATTRACTED')?.count ?? 0) > 0) out = 'seated';
  }
  return out;
};
'''
open(M+name+'.test.ts','w').write(h+common+open(B+name+'.body.ts').read())
