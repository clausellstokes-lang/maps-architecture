exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
D='packages/layout/test/infill/fabric/'
sub(D+'seeds.test.ts',[
("import { fixture, GROUND, kerbNow, P, runFixture, twoDistricts, type Fixture } from './support.js';","import { edgeReader, insidePart, partsOf } from '../../../src/infill/plan/edge.js';\nimport { faceWith } from '../../../src/infill/plan/ladder.js';\nimport { poleOf } from '../../../src/infill/plan/judge.js';\nimport { PARTS } from '../../../src/infill/plan/parts.js';\nimport { readDistrict } from '../../../src/infill/plan/town.js';\nimport { ARENA, fixture, GROUND, kerbNow, P, runFixture, twoDistricts, type Fixture } from './support.js';"),
('''  for (const seed of [7, 11]) {
    it(`property (two districts, seed ${String(seed)}): every recorded seed lies strictly inside one ring of kerb(its L1 face), the split blocks’ two among them`, { timeout: 300_000 }, () => {
      const f = twoDistricts({ seed });
      const out = runFixture(f);
      let split = 0;
''','''  /** The pole of the part of a district's exact road edge, read from the finished map, that holds a point. */
  function finishedPole(f: Fixture, district: string): (q: LatticePoint) => LatticePoint | null {
    const town = readDistrict(f.plat, GROUND, district, f.widths, [], PARTS);
    const read = edgeReader(PARTS, true);
    return (q) => {
      const face = faceWith(town, PARTS, q, -1);
      const edge = face < 0 ? null : read(town, face);
      const part = edge?.ok === true ? partsOf(edge.value).find((x) => insidePart(x.rings, q)) : undefined;
      return part === undefined ? null : poleOf(part.rings);
    };
  }

  for (const seed of [7, 11]) {
    it(`two districts, seed ${String(seed)}: every seed S8 records is the pole of its part of the exact road edge on the finished map, the split blocks’ among them`, { timeout: 300_000 }, () => {
      // Exact: a long block has two largest circles of one size many metres apart, and another reading of its edge can take the other.
      const f = twoDistricts({ seed });
      const out = runFixture(f);
      let seeds = 0;
      let split = 0;
      for (const { district } of f.districts) {
        const pole = finishedPole(f, district.id);
        for (const b of out.infill.blockFaces.filter((x) => out.blocks.find((y) => y.id === x.block)?.district === district.id)) {
          if (b.seeds.length > 1) split += 1;
          for (const s of b.seeds) {
            seeds += 1;
            expect(pole(s), b.block).toEqual(s);
          }
        }
      }
      expect(split).toBeGreaterThan(0);
      expect(seeds).toBeGreaterThan(out.blocks.length);
    });

    it.each([['the registered fabric', {}], ['the ladder on the arena', ARENA]] as const)(`property (two districts, seed ${String(seed)}): every recorded seed lies strictly inside one ring of kerb(its L1 face), the split blocks’ two among them: %s`, { timeout: 300_000 }, (_, form) => {
      const f = twoDistricts({ seed });
      const out = runFixture(f, form);
      let split = 0;
'''),
('''      // end (N-57 (4): ≤ 2 · attractCm on an edge; measured ≤ 8 cm here, where the child FACE's pole lies 13–389 cm off).
''','''      // end (N-57 (4): ≤ 2 · attractCm on an edge; measured ≤ 8 cm here, where the child FACE's pole lies 13–389 cm off).
      // That is the arena's ladder's definition; the plan's is the exact edge's pole, held above.
'''),
('''          expect(pole).not.toBeNull();
          if (pole !== null) expect(Math''','''          expect(pole).not.toBeNull();
          if (pole !== null && form === ARENA) expect(Math'''),
])
sub(D+'sharedVertex.test.ts',[
("import { CELLS, fixture, GROUND, kerbNow, P, type Fixture,","import { ARENA, CELLS, fixture, GROUND, kerbNow, P, type Fixture,"),
("  for (const seed of [7, 13]) {\n    it(`S8 on the bend (seed","  // Two seeds of the first forty at which a lane ends near V and slid no more than the gap.\n  for (const seed of [6, 10]) {\n    it(`S8 on the bend (seed"),
("runS8({ ...f.input, seams, faults: { portalsUnread: true } }","runS8({ ...f.input, ...ARENA, seams, faults: { portalsUnread: true } }"),
])
sub(D+'splitSeeds.test.ts',[
("import { fixture, GROUND, kerbNow, P, runFixture, waySegments, type Fixture } from './support.js';","import { ARENA, fixture, GROUND, kerbNow, P, runFixture, waySegments, type Fixture } from './support.js';"),
('''// Fixture seeds 4 and 2 split it (a through alley and a back lane; found by a sweep of seeds 1–12, where 4, 9, 10, 12
// and 2 split the face); every split block of both runs is read the same way.
''','''// Fixture seeds 4 and 24 split it (an alley and a back lane; found by a sweep of seeds 1–60, of which 27 split the
// face); every split block of both runs is read the same way.
'''),
("  for (const seed of [4, 2]) {\n    it(`fixture seed ${String(seed)}: the face splits;","  for (const seed of [4, 24]) {\n    it(`fixture seed ${String(seed)}: the face splits;"),
("  // seed), on the fixture's honest splits.\n","  // seed), on the fixture's honest splits. The fault is the arena's ladder's, and so is the run.\n"),
("runFixture(f, { faults: { noParentPart: true } });","runFixture(f, { ...ARENA, faults: { noParentPart: true } });"),
])
