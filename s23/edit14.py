import json
D='/home/user/maps-architecture/plat/packages/'
p=D+'testkit/test/kernel/arr-bands/harness.test.ts'; s=open(p).read()
s=s.replace("{ corridorUnion: 0, deadEnd: 0, widened: 0, tileRings: 0 }","{ corridorUnion: 1_912_178_479, deadEnd: -1_304_225_096, widened: -2_018_491_780, tileRings: 864_749_567 }"); open(p,'w').write(s)
B=D+'kernel/test/arr/bands/'
h=json.load(open('/home/user/maps-scratch/waves/s23/out/q191-b.json'))
f=B+'folded-networks.json'; t=open(f).read(); rows=json.loads(t)
for q in h: print(q['seed'],q['no'],q['gap'],q['key'],q['stored'],q['ways'],q['roots'])
for q in h:
    if q['seed'] in(300,548): rows.append({'name':f"seed {q['seed']} no {q['no']}",'ways':q['ways'],'lanes':q['lanes'],'roots':q['roots']})
open(f,'w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n')
p=B+'derived.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("/** Two networks, whole, each with one way whose leg back is laid on its leg out (reading (e)). */","/** Four networks, whole, each with one way whose leg back is laid on its leg out (reading (e)): `seed 300` and `seed 548` with no leg within attractCm of another point of the way. */")
sub("it('a folded way (reading (e)), two networks whole: the arena","it('a folded way (reading (e)), four networks whole, two of them with no leg within attractCm of another point of the way: the arena")
sub("const WANT: Record<string, { folded: string[]; stored: [number, number][]; counts: number[] }> = {","const WANT: Record<string, { folded: string[]; stored: [number, number][]; counts: number[]; gap?: number }> = {")
sub("""counts: [1, 1, 5, 22] },
    };""","""counts: [1, 1, 5, 22] },
      // the leg back passes 53.9 and 28.4 cm from the way's first point, and is routed there all the same (round S23, LINE 6)
      'seed 300 no 3': { folded: ['way:way:0'], stored: [], counts: [], gap: 53.94 },
      'seed 548 no 37': { folded: ['way:way:0'], stored: [], counts: [], gap: 28.45 },
    };""")
sub("""      expect(xy(n.chains.find((c) => c.key === n.folded[0])?.points ?? []), q.name).toEqual(WANT[q.name].stored);
""","""      const chain = n.chains.find((c) => c.key === n.folded[0]);
      expect(xy(chain?.points ?? []), q.name).toEqual(WANT[q.name].stored);
      const way = q.ways[Number(n.folded[0].split(':').pop())];
      const drawn = [onFrame(way.a), [way.x, way.y], onFrame(way.b)].map(([x, y]) => ({ x, y }));
      if (WANT[q.name].gap === undefined) expect(legGap(drawn), q.name).toBeLessThanOrEqual(LATTICE.attractCm);
      else expect(legGap(drawn), q.name).toBeCloseTo(WANT[q.name].gap as number, 2);
""")
open(p,'w').write(s)
