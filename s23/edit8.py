D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'population.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
i=s.index("  // THE THIN MEASURE, face by face\n"); j=s.index("  if (firstBand(table).length === 0) return runsOf();\n  // bandUnion's closings",i)
s=s[:i]+"""  // THE THIN MEASURE, face by face
  for (const row of measured(p, 2, faces, v, (f) => read.get(f), commitRung, acc.plantCm)) {
    const { cm } = row;
    acc.faces += 1;
    acc.pieces += row.pieces;
    if (cm === 0) acc.same += 1;
    else if (cm <= 1) acc.within1 += 1;
    else if (cm <= BOUND_CM) acc.within += 1;
    else acc.beyond += 1;
    if (row.read !== row.commit) acc.mixed.push({ ...row, index, input });
    if (row.thick > 0) acc.thick.push({ ...row, index, input });
    if (cm > BOUND_CM) acc.far.push({ ...row, index, input });
  }
"""+s[j:]
sub("""/** One network of the population""" if False else """/**
 * One network of the population (bfuzz.test.ts's""","""/**
 * THE THIN MEASURE of a commit: per L1 face with a reading, its committed blocks (its own rings where whole) against the
 * reading's rings: the two-way Hausdorff distance (∞ where one side is empty and the difference is not), the difference's pieces
 * and those not thin (thin.ts). `plantCm`: a second-rung commit read that many centimetres off, in x (the measure's control).
 */
export function measured(p: Plat, level: 2 | 3, faces: readonly FaceId[], v: BandResult, readOf: (f: FaceId) => { readonly rings: Ring[]; readonly rung: 1 | 2 } | undefined, commitRung: 1 | 2, plantCm = 0): Omit<FaceCase, 'index' | 'input'>[] {
  const ancestor = (c: FaceId): FaceId => (level === 2 ? p.faces[2].parent[c] : p.faces[2].parent[p.faces[3].parent[c]]);
  const out: Omit<FaceCase, 'index' | 'input'>[] = [];
  for (const f of faces) {
    const got = readOf(f);
    if (got === undefined) continue;
    let committed = v.whole.includes(f) ? ringsOf(p, 1, f) : v.blocks.filter((c) => ancestor(c) === f).flatMap((c) => ringsOf(p, level, c));
    if (plantCm !== 0 && commitRung === 2) committed = committed.map((r) => r.map((q) => ({ x: q.x + plantCm, y: q.y }) as LatticePoint));
    let cm = 0;
    let pieces = 0;
    let thick = 0;
    if (JSON.stringify(normals(got.rings).sort()) !== JSON.stringify(normals(committed).sort())) {
      const d = thinDifference(got.rings, committed as Ring[]);
      pieces = d.pieces;
      thick = d.thick.length;
      cm = d.pieces === 0 ? 0 : got.rings.length === 0 || committed.length === 0 ? Infinity : hausdorffFast(got.rings, committed);
    }
    out.push({ face: f, read: got.rung, commit: commitRung, cm: Math.round(cm * 100) / 100, pieces, thick });
  }
  return out;
}

/** bandUnion of a network on the ladder, measured against the exact read it began with (the control's, on a second-rung commit). */
export function bandMeasured(build: () => Net, plantCm = 0): { rung: number | null; rows: Omit<FaceCase, 'index' | 'input'>[] } {
  const { p, faces, table } = builtUpTo(build, 'bandUnion');
  const bw = bandWidths(table);
  const read = new Map(readIn(p, 3, (o) => faces.map((f) => {
    const x = exactRead(o, f, bw, undefined, false);
    return [f, x.ok ? { rings: x.value.kerb, rung: 1 as const } : undefined] as const;
  })));
  setServedMode(p, 'ladder');
  const r = runOp(p, faces, table, 'bandUnion');
  if (!r.ok) throw new Error(`population: ${r.code} ${r.detail}`);
  const rung = (ladderLog(p) as LadderLog).lastOp?.rung ?? null;
  return { rung, rows: measured(p, 3, faces, r.value.value, (f) => read.get(f), rung as 1 | 2, plantCm) };
}

/**
 * One network of the population (bfuzz.test.ts's""")
sub("/** One face whose read and commit took different rungs (or, `far`, of any rungs, whose difference is beyond the bound). */","/** One face measured: its read's and its commit's rung, their distance, the difference's pieces and those not thin. */")
open(p,'w').write(s)

p=D+'ladderfuzz.test.ts'; s=open(p).read()
i=s.index("import { readFileSync, writeFileSync }")
s="""// M0-a-09 hardening round S22, LINE 6 (A) (rulings 'The ladder measured' 2, 5; Q2, Q3, Q7; review-4 U-6, U-7; J800's Q90), its
// figures re-made by round S23 (LINES 1, 3, 4): THE B-FUZZ BANDS POPULATION UNDER THE LADDER — bfuzz.test.ts's own arbitraries
// at the seed 20 261 112 (its draws those of `PLAT_FUZZ_SEED=20261112`: 10 000 networks, 2 000 of the widened family), every
// network read and committed on an arena `setServedMode` serves the ladder on (population.ts). FAILING:
//   * no network the base commits is refused (its refused networks, from the unswitched run, are the literal `base`), and per
//     operation and family the refused networks are at or below the base's; every refusal on both rungs is classed by cause;
//   * line 4 (i) on every second-rung operation, what `kerb` serves on every read, at most two runs an operation;
//   * the run's own figures as LITERALS (s22-rungs.json, keyed to this build's run): the second-rung reads and operations, the
//     refused networks, the MIXED faces — read and commit on different rungs —, the faces of corridorUnion's commits with a
//     difference piece that is NOT THIN, and those beyond S8 ≡ S9's bound; second rungs and refusals not above round S22's.
// THE THIN MEASURE'S OTHER SIDE IS X(F) NOW. Round S22 read the commit against the lone lay of the face, which made the
// commit's own mistakes and hid them; against X the list `thick` is longer (20 faces then), on the same commits. Its bar is
// the bound: `far` holds the faces beyond 73.5 cm, the declared few. A smaller run (PLAT_FUZZ_RUNS) draws a prefix of the same
// networks and is held to the literals' prefix.
//
// UNSWITCHED (line 4 (v)): the same networks served the construction, one run an operation, the exact read made beside every
// served read on its own open transaction: a slice here, the whole population with PLAT_S22_FULL=1.
// PLAT_S22_SEEDS (a list) runs other seeds, without the literals; PLAT_S22_OUT names a folder for the runs' lists.
"""+s[i:]
sub("import { afterEach, describe, expect, it } from 'vitest';","import { describe, expect, it } from 'vitest';")
sub("import { chordArb, HARD, NETS, wayArb } from './corpus.js';\nimport { ladderNetwork, Population, Q90_CLASS } from './population.js';\nimport { network, wideNetwork } from './support.js';\nimport { LadderWatch } from './watch.js';\n","import { chordArb, HARD, NETS, wayArb } from './corpus.js';\nimport { bandMeasured, BOUND_CM, ladderNetwork, Population, Q90_CLASS } from './population.js';\nimport { network, wideNetwork, type Chord, type WideWay } from './support.js';\n")
sub("""  readonly thick: readonly FaceRow[];
  readonly base""","""  readonly thick: readonly FaceRow[];
  readonly far: readonly FaceRow[];
  readonly base""")
sub("""let watch: LadderWatch | null = null;
afterEach(() => {
  watch?.uninstall();
  watch = null;
});

""","")
sub("; inexact first-rung faces ${JSON.stringify(acc.causes)}; closings","; exact reads refused beside a served one ${String(acc.exactRefused)}; closings")
i=s.index("  it('the literals are within the rulings\\' bounds"); j=s.index("  for (const family of ['main', 'widened'] as const) {",i)
s=s[:i]+"""  it('the literals: no second rung, no refusal (round S22\\'s: one read, one operation, none), no mixed face; the bar of the measure against X is the bound', () => {
    const second = RUN.second.filter((c) => c.op === 'kerb').length;
    const operations = RUN.counts.main.ops[2] + RUN.counts.widened.ops[2];
    const both = RUN.counts.main.ops[0] + RUN.counts.widened.ops[0] + RUN.counts.main.reads[0] + RUN.counts.widened.reads[0];
    expect([second, operations, both, RUN.mixed.length]).toEqual([0, 0, 0, 0]);
    expect([RUN.thick.length, RUN.far.length]).toEqual([THICK, FAR]);
    expect(RUN.far.filter((m) => m.cm !== null && m.cm <= BOUND_CM)).toEqual([]);
  });

  it('the thin measure has teeth: a second-rung commit is thin against X, and moved 30 cm it is not — a corridorUnion by a planted refusal of the first rung, bandUnion on main 3 nos 931 and 2377', () => {
    const input = (key: string): unknown => (JSON.parse(readFileSync(new URL('./s23-cases.json', import.meta.url), 'utf8')) as { networks: { key: string; input: unknown }[] }).networks.find((c) => c.key === key)?.input;
    const planted = input('362') as WideWay[];
    const judged = (plantCm: number): Population => {
      const acc = new Population();
      acc.plantCm = plantCm;
      ladderNetwork(() => wideNetwork(planted), planted, 362, acc, 'ladder', { firstRungRefuses: () => true });
      return acc;
    };
    const [plain, moved] = [judged(0), judged(30)];
    // face by face; the third is covered whole — no block on either rung, so nothing to move
    expect(plain.mixed.map((m) => [m.face, m.read, m.commit, m.cm, m.pieces, m.thick])).toEqual(PLAIN);
    expect(moved.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual(MOVED);
    for (const key of ['931', '2377']) {
      const chords = input(key) as Chord[];
      const [still, off] = [bandMeasured(() => network(chords)), bandMeasured(() => network(chords), 30)];
      expect([still.rung, off.rung], key).toEqual([2, 2]);
      expect(still.rows.length, key).toBeGreaterThan(0);
      expect(still.rows.filter((r) => r.thick > 0), key).toEqual([]);
      expect(off.rows.filter((r) => r.thick === 0), key).toEqual([]);
    }
  });

"""+s[j:]
sub("""        expect(acc.thick.map(row), 'the faces whose difference is not thin').toEqual(upTo(RUN.thick, family, runs).map(row));
""","""        expect(acc.thick.map(row), 'the faces whose difference is not thin').toEqual(upTo(RUN.thick, family, runs).map(row));
        expect(acc.far.map(row), 'the faces beyond the bound').toEqual(upTo(RUN.far, family, runs).map(row));
""")
sub("""        watch = new LadderWatch({ clock: () => performance.now() });
        if (process.env.PLAT_S22_WATCH !== '0') watch.install();
""","")
sub("""        console.info(`WATCH ${family}: ${watch.line()}`);
        for (const q of watch.thick) console.info(`WATCH thick ${q}`);
""","")
sub("in one run, the ladder beside every read`","in one run, the exact read beside every read`")
sub("""        if (process.env.PLAT_S22_WATCH === '0') return;
        // the ladder beside every read refuses none the construction serves
        expect(watch.reads).toBeGreaterThan(acc.networks);
        expect(watch.rungs[0]).toBe(0);
""","""        // the exact read beside every read refuses none the construction serves
        expect(acc.reads[2]).toBeGreaterThan(acc.networks);
        expect(acc.exactRefused).toBe(0);
""")
open(p,'w').write(s)
