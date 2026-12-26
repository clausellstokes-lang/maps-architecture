exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
sub('bench/test/bentcut/fcut.test.ts',[
("const NO_REPORT = { report: undefined } as never;","import { ARENA } from './support.js';\n\nconst NO_REPORT = { report: undefined } as never;"),
])
t=open(R+'bench/test/bentcut/fcut.test.ts').read()
t=t.replace("} from '../../src/bentcut/index.js';\n\nimport { ARENA }","} from '../../src/bentcut/index.js';\nimport { ARENA }")
# indent the inner loop
a=t.index("      for (const form of [{}, ARENA]) {\n"); b=t.index("      }\n    }\n    expect(deeper)")
body=t[a:b].split('\n')
body=[body[0]]+[('  '+l if l else l) for l in body[1:]]
t=t[:a]+'\n'.join(body)+t[b:]
open(R+'bench/test/bentcut/fcut.test.ts','w').write(t)
f='bench/test/bentcut/signature.test.ts'
sub(f,[
("import { runS8 } from '@plat/layout';\nimport { describe","import { BENT_CUT, PlannedFabric, runS8, type FabricStrategy } from '@plat/layout';\nimport { describe"),
("import type { Cm, LatticePoint } from '@plat/kernel';","import { err, type Cm, type LatticePoint } from '@plat/kernel';"),
("  type SignatureCut,\n} from '../../src/bentcut/index.js';\n","  type SignatureCut,\n} from '../../src/bentcut/index.js';\nimport { ARENA } from './support.js';\n"),
("// the replay that finds each committed cut's plan,","// the run that is told each committed cut's plan,"),
("  it('runs S8’s own batch: the same report as runS8, and every planner cut lands on its committed lane', { timeout: 600_000 }, () => {","  it('runs S8 itself: the same report as runS8, and every planner cut was told of and lands on its committed lane', { timeout: 600_000 }, () => {"),
("        const own = runS8(faceDistrict(face.polygon, 900 + i).input, { report: undefined } as never);\n","        const fresh = faceDistrict(face.polygon, 900 + i);\n        const own = runS8(fresh.input, { report: undefined } as never);\n"),
("        // The replay leaves the arena as it found it (its transaction is rejected).\n        expect(r.facesAfter).toBeGreaterThanOrEqual(1);\n","        // The run stands on the district's own arena, S8's faces and no other.\n        expect(r.facesAfter).toBe(districtFaces(fresh.plat, fresh.input.districts[0].district.id));\n        expect(districtFaces(fd.plat, fd.input.districts[0].district.id)).toBe(r.facesAfter);\n"),
("  districtSeed,\n  faceAt,","  districtFaces,\n  districtSeed,\n  faceAt,"),
('''  it('a rung-(c) lane is the ladder’s own: counted, never replayed as a planner cut (K12; F-CUT concave #106, seed 1)', { timeout: 600_000 }, () => {
    // Every frame of rung (a) planned nothing on #106 and its depth-0 ladder cut by rung (c) (M0-b-03's Q65).
    const fd = faceDistrict(faceAt('concave', 106, 1).polygon, districtSeed('concave', 1, 106));
''','''  /** One face's district with S8 run by another fabric. */
  const districtWith = (fabrics: ReadonlyMap<string, FabricStrategy> | undefined, seed: number): FaceDistrict => {
    const fd = faceDistrict([RECT], seed);
    return { ...fd, input: { ...fd.input, ...(fabrics === undefined ? {} : { fabrics }) } };
  };
  /** The registered fabric whose ear hears the n-th lane's cut 40 cm beside its place. */
  const beside = (n: number): FabricStrategy => ({
    ...PlannedFabric,
    partitionAll: (all, ...rest) => {
      let told = 0;
      return (PlannedFabric.partitionAll as NonNullable<FabricStrategy['partitionAll']>)(all.map((x) => ({
        ...x,
        ctx: { ...x.ctx, faults: { ...x.ctx.faults, laid: (lane, face, plan, cut) => x.ctx.faults?.laid?.(lane, face, plan, (told += 1) === n ? { ...cut, chain: cut.chain.map((q) => ({ x: q.x + 40, y: q.y + 40 })) } : cut) } },
      })), ...rest);
    },
  });

  it('a planned chain 40 cm beside its lane is missed, and so is every planner cut of a stage that runs the arena’s ladder and tells of none: the replay clause fails (M0-b-03 S13)', { timeout: 300_000 }, () => {
    const run = (fabrics?: ReadonlyMap<string, FabricStrategy>) => {
      const r = replayDistrict(districtWith(fabrics, 77), 'curved');
      if ('error' in r) throw new Error(r.error);
      return r;
    };
    const clause = (r: ReturnType<typeof run>): unknown => {
      const s = foldSignature([{ phase: 'full', kind: 'curved', i: 0, setup: null, refused: null, cuts: r.cuts, counts: r.counts, arrivals: r.arrivals } as unknown as FullRecord]);
      return [s.replay.missed, s.replay.pass];
    };
    const good = run();
    expect(good.counts.planner).toBeGreaterThan(3);
    expect(clause(good)).toEqual([0, true]);
    const off = run(new Map([[BENT_CUT, beside(2)]]));
    expect(off.report).toEqual(good.report);
    expect([off.counts.matched, off.counts.missed]).toEqual([good.counts.planner - 1, 1]);
    expect(off.counts.misses).toEqual([expect.stringContaining('does not land on the lane')]);
    expect(off.cuts).toHaveLength(off.counts.matched);
    expect(clause(off)).toEqual([1, false]);
    const arena = run(ARENA.fabrics);
    expect(arena.counts.planner).toBeGreaterThan(3);
    expect(arena.counts).toMatchObject({ matched: 0, missed: arena.counts.planner, misses: expect.arrayContaining([expect.stringContaining('the stage did not tell of it')]) as unknown });
    expect(arena.cuts).toEqual([]);
    expect(clause(arena)).toEqual([arena.counts.planner, false]);
  });

  it('a lane of a plan that was refused is not measured: the one laid in its place is, though it has its id (M0-b-03 S13)', { timeout: 300_000 }, () => {
    const fd = faceDistrict([RECT], 77);
    const told: string[] = [];
    let asked = 0;
    const faults = {
      prove: (record: { rows: ArrayLike<number>; x: ArrayLike<number>; y: ArrayLike<number>; origin: ArrayLike<number> }, real: (r: never) => ReturnType<typeof err>) => {
        asked += 1;
        if (asked > 1) return real(record as never);
        const e = Array.from(record.rows).indexOf(0);
        const [a, b] = [2 * e, 2 * e + 1].map((h) => `(${String(record.x[record.origin[h]])}, ${String(record.y[record.origin[h]])})`);
        told.push(`${a}–${b}`);
        return err('E_INVARIANT', `subdivision meet: refused by the test at the edge ${a}–${b}`);
      },
    };
    const r = replayDistrict({ ...fd, input: { ...fd.input, faults: faults as never } }, 'curved');
    if ('error' in r) throw new Error(r.error);
    expect(told).toHaveLength(1);
    expect(r.report.rungs.filter((x) => x.rung === 'commit').map((x) => x.outcome)).toEqual(['cut']);
    expect(r.counts.planner).toBeGreaterThan(3);
    expect([r.counts.matched, r.counts.missed]).toEqual([r.counts.planner, 0]);
    expect(r.counts.planner + r.counts.fallback + r.counts.deep).toBe(r.counts.cuts);
    expect(r.counts.cuts).toBe(r.report.lanes);
  });

  it('a rung-(c) lane is the ladder’s own: counted, never read as a planner cut (K12; F-CUT concave #1920, seed 1)', { timeout: 600_000 }, () => {
    // Every frame of rung (a) is refused on #1920 and its depth-0 ladder cuts by rung (c) (M0-b-03's Q65).
    const fd = faceDistrict(faceAt('concave', 1920, 1).polygon, districtSeed('concave', 1, 1920));
'''),
])
