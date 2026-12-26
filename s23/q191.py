# build zz-q191.test.ts: derived.test.ts's builders with a search over seeds
D='/home/user/maps-scratch/waves/selfcheck-build-M0-a-09-fix-s23/plat/packages/kernel/test/arr/bands/'
s=open(D+'derived.test.ts').read()
i=s.index("/** The figures' report line (line 9's REPORTED rows). */")
j=s.index("/** A lane draw:"); k=s.index("/** The ring's edges long enough to take a landing")
wa=s.index("  const wayArb: fc.Arbitrary<WideWay> = fc.record({"); wb=s.index("  /** The straight-lanes property")
out=s[:i]+"\n"+s[wa:wb]+"""
import { writeFileSync } from 'node:fs';
it('search', { timeout: HARD }, () => {
  const [a, b, size] = (process.env.SEEDS as string).split(',').map(Number);
  const hits: unknown[] = [];
  let kept = 0; let folded = 0;
  for (let seed = a; seed < b; seed += 1) {
    let i = 0;
    fc.assert(fc.property(fc.array(wayArb, { minLength: 1, maxLength: 3 }), fc.array(laneArb(true), { minLength: 36, maxLength: 36 }), fc.tuple(fc.nat(100), fc.nat(100)), (ways, lanes, roots) => {
      const no = i++;
      if (!ways.some((w) => w.kind === 'bent')) return;
      const n = wayNet(ways); kept += 1;
      if (n.folded.length === 0) return;
      folded += 1;
      for (const k of n.folded) { const c = n.chains.find((q) => q.key === k)!; const drawn = c.points; const at = ways[Number(k.split(':').pop())]; const gap = legGap([onFrame(at.a), [at.x, at.y], onFrame(at.b)].map(([x, y]) => ({ x, y }))); if (gap > 26.5) { hits.push({ seed, no, gap, key: k, stored: drawn, ways, lanes, roots }); console.info('HIT', seed, no, gap, JSON.stringify(drawn)); } }
    }), { seed, numRuns: size });
  }
  console.info('TOTAL', kept, folded, hits.length);
  writeFileSync(process.env.OUTF as string, JSON.stringify(hits));
});
"""
open(D+'zz-q191.test.ts','w').write(out)
