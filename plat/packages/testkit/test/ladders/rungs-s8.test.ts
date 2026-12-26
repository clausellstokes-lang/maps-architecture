// M0-x-05: F-CUT's rungs and F-WORK's cut rung on S8's real Stage (§4.6 step 8, §5.2 F-CUT and F-WORK; C-0085,
// C-0269): each rung reached by exactly its fixture and leaving its report code — the reflex pre-cut, the antenna split,
// rung (a)'s turned frame, (b)'s mean normal, (c)'s slid foot with W_CUT_SLID (in S8's record and in a generation
// report), (d)'s court — and the recursion stopped at a low cut.recursionDepth floor, `work_cut` with the count; the
// plain rectangle district leaves none of them. The reader counts a rung only where it took. Hardening round S1: a face
// above (d)'s area bound is cut by (c), never a court (M0-b-03 N-3); the slid face is above the bound too; a second
// plain control, a hexagon (notes row 8). M0-b-03's round S13: the commit rung, by a refusal planted at the proof. S8's warnings reach the generation report of a whole town's run, the district
// read from the run.
import { cutCells, ReportBuilder, s8Stage, type DistrictReport, type ReportSink, type S8Output } from '@plat/layout';
import { loadTable } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { LADDER_ANTENNA_DISTRICT, LADDER_CONTROLS, LADDER_FIXTURES, ladderChain, ladderLowFloor, ladderReadS8, ladderSmallFlat } from '@plat/testkit';
import { ABOVE_BOUND_FACE, COURT_L, familyFace, fcutConcave, HEXAGON, L_SHAPE, PADDED_YARD, RECT, twoDistricts } from '../../src/ladders/fixtures.js';
import { districtOf, type S8Case } from '../../src/ladders/support.js';

/** The shoelace area of a ring (cm²). */
function areaOf(ring: readonly { readonly x: number; readonly y: number }[]): number {
  let a = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const p = ring[i];
    const q = ring[(i + 1) % ring.length];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}

/** §4.6 step 8 (d)'s bound for a face's band: the cut table's substitutionAreaFactor (2) × e_hi². */
function boundOf(rep: DistrictReport, face: string): number {
  const factor = loadTable('cut').cell('ladder', 'substitutionAreaFactor').value as number;
  const stop = rep.stops.find((st) => st.face === face);
  if (stop === undefined) throw new Error(`no stop line for ${face}`);
  return factor * stop.eHiCm * stop.eHiCm;
}

const fixture = (id: string) => {
  const f = LADDER_FIXTURES.find((x) => x.id === id) ?? LADDER_CONTROLS.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no fixture ${id}`);
  return f;
};

function s8Of(c: S8Case, patch: Record<string, unknown> = {}, report?: ReportSink): S8Output {
  const st = s8Stage();
  const r = st.run(st.inputsOf({ ...c.input, ...patch }, { kind: 'all' }), { report } as never);
  if (!r.ok) throw new Error(`S8 refused: ${r.code} ${r.detail}`);
  return r.value as S8Output;
}

const only = (out: S8Output): DistrictReport => {
  expect(out.infill.report.refused).toEqual([]);
  expect(out.infill.report.districts.length).toBe(1);
  return out.infill.report.districts[0];
};

describe('each F-CUT rung by its fixture on S8’s Stage object (§4.6 step 8)', () => {
  it('cut/reflex — the L’s top face is split at its reflex vertex first: the pre-cut takes, nothing else', { timeout: 120_000 }, () => {
    expect(fixture('cut/reflex').run()).toEqual({ 'S8 F-CUT pre': 1 });
    const rep = only(s8Of(districtOf([L_SHAPE], 1)));
    const top = rep.faces[0].face;
    expect(rep.rungs[0]).toMatchObject({ face: top, rung: 'pre', attempt: 0, outcome: 'cut' });
    // The cut leaves the reflex vertex (12 000, 12 000): the L's first face split there, the face count rising.
    expect(rep.faces[0]).toMatchObject({ depth: 0, outcome: 'cut', facesAfter: 2 });
  });

  it('cut/turned-frame — the top face’s attempt-0 plan is refused and the frame turned once cuts (its turn 36°)', { timeout: 120_000 }, () => {
    expect(fixture('cut/turned-frame').run()).toEqual({ 'S8 F-CUT a@attempt>=1': 1 });
    const f = familyFace('curved', 3);
    const rep = only(s8Of(districtOf(f.polygon, f.seed)));
    const turned = rep.rungs.filter((r) => r.rung === 'a' && r.attempt >= 1 && r.outcome === 'cut');
    expect(turned.length).toBe(1);
    const face = turned[0].face;
    const lines = rep.rungs.filter((r) => r.face === face);
    expect(lines.map((r) => [r.rung, r.attempt, r.outcome])).toEqual([
      ['a', 0, 'refused'],
      ['a', 1, 'cut'],
    ]);
    expect(lines[1].turnCdeg).toBe(cutCells().ladderTurnCdeg);
    expect(lines[1].key).toMatch(/cut\.t.*\/a=1/);
  });

  it('cut/mean-normal — the three frames refused, rung (b) cuts the face', { timeout: 120_000 }, () => {
    expect(fixture('cut/mean-normal').run()).toEqual({ 'S8 F-CUT b': 1 });
    const f = familyFace('round-joined', 130);
    const rep = only(s8Of(districtOf(f.polygon, f.seed)));
    const b = rep.rungs.filter((r) => r.rung === 'b' && r.outcome === 'cut');
    expect(b.length).toBe(1);
    const lines = rep.rungs.filter((r) => r.face === b[0].face).map((r) => [r.rung, r.attempt, r.outcome]);
    expect(lines.slice(-4)).toEqual([
      ['a', 0, 'refused'],
      ['a', 1, 'refused'],
      ['a', 2, 'refused'],
      ['b', 0, 'cut'],
    ]);
  });

  it('cut/court — a face within (d)’s area bound that no rung cuts becomes a court block (the substitution, C-0036)', { timeout: 120_000 }, () => {
    expect(fixture('cut/court').run()).toEqual({ 'S8 F-CUT d': 1 });
    const out = s8Of(districtOf([COURT_L], 1));
    const rep = only(out);
    expect(rep.rungs.at(-1)).toMatchObject({ rung: 'd', outcome: 'block' });
    expect(rep.faces).toHaveLength(1);
    expect(rep.faces[0].outcome).toBe('court');
    expect(out.infill.blockFaces.map((b) => b.how)).toEqual(['court']);
    expect(out.blocks.map((b) => b.interior)).toEqual(['court']);
    expect(rep.residueAreaCm2).toBe(rep.builtAreaCm2);
    // The face lies within (d)'s bound: the slide stops at its first refused foot; the sweep is refused at each of its twenty places,
    // each for the width it leaves (M0-b-03, round S14); then (d) takes it.
    expect(areaOf(COURT_L)).toBeLessThanOrEqual(boundOf(rep, rep.faces[0].face));
    const c = rep.rungs.filter((r) => r.rung === 'c');
    expect(c.filter((r) => r.place === undefined).map((r) => [r.slide, r.why])).toEqual([[0, 'width']]);
    expect(c.filter((r) => r.place !== undefined).map((r) => [r.place, r.why])).toEqual(Array.from({ length: 20 }, (_, i) => [i + 1, 'width']));
    // By its shape and not by a draw.
    for (let seed = 2; seed <= 20; seed += 1) expect(only(s8Of(districtOf([COURT_L], seed))).faces.map((x) => x.outcome), `seed ${String(seed)}`).toEqual(['court']);
  });

  it('above (d)’s bound — F-CUT concave #1920 (seed 1), 3.92 × e_hi²: every rung before (c) and every straight foot refused, (c) cuts it, never a court (§4.6 step 8 (d); M0-b-03 N-3)', { timeout: 120_000 }, () => {
    const c = fcutConcave(ABOVE_BOUND_FACE);
    const out = s8Of(c.case);
    const rep = only(out);
    const top = rep.faces.find((x) => x.depth === 0);
    if (top === undefined) throw new Error('no depth-0 face');
    const bound = boundOf(rep, top.face);
    expect(areaOf(c.polygon[0])).toBeGreaterThan(bound);
    const lines = rep.rungs.filter((r) => r.face === top.face);
    // The ladder reaches (c) with nothing cut, and (c)'s slide runs on past its first refused foot (a face within the
    // bound would stop there and take (d)) …
    expect(lines.filter((r) => r.rung !== 'c').every((r) => r.outcome === 'refused' || r.outcome === 'none')).toBe(true);
    const refusedC = lines.filter((r) => r.rung === 'c' && r.outcome === 'refused');
    expect(refusedC.length).toBeGreaterThan(1);
    // … and (c) cuts it: the face is cut, no substitution line, never a court.
    expect(lines.at(-1)).toMatchObject({ rung: 'c', outcome: 'cut' });
    expect(lines.some((r) => r.rung === 'd')).toBe(false);
    expect(top).toMatchObject({ outcome: 'cut', facesAfter: 2 });
    expect(rep.faces.some((x) => x.outcome === 'unresolved')).toBe(false);
  });

  it('cut/slide — a yard with two pads, above (d)’s bound: (a) and (b) refused, (c)’s foot slid 3 steps past refused feet, W_CUT_SLID 3 in S8’s record and in a generation report', { timeout: 120_000 }, () => {
    // Two children of the slid face are longer than 160 m (round S14 of M0-b-03): the first frame's cut ends on an edge without a street and
    // waits, and the turned one's, a slit onto a pad, stands.
    expect(fixture('cut/slide').run()).toEqual({ 'S8 F-CUT W_CUT_SLID': 3, 'S8 F-CUT a@attempt>=1': 2 });
    // The run writes through a generation report's own sink, as the runner hands it to the stage.
    const st = s8Stage();
    const report = new ReportBuilder('test', { seed: 1, rung: 'CITY' }, () => 'district:x');
    const sink = report.sinkFor(report.openStage(st.id, st.workLimits.map((l) => l.counter), st.invariants), st.id);
    const rep = only(s8Of(districtOf(PADDED_YARD, 1), {}, sink));
    const c = rep.rungs.filter((r) => r.rung === 'c' && r.outcome === 'cut');
    expect(c.map((r) => r.slide)).toEqual([3]);
    // The slid face's whole ladder: every rung before (c) refused, then the slide's feet in order.
    const slid = rep.rungs.filter((r) => r.face === c[0].face);
    expect(slid.map((r) => [r.rung, r.attempt, r.outcome, r.slide])).toEqual([
      ['a', 0, 'refused', undefined],
      ['a', 1, 'refused', undefined],
      ['a', 2, 'refused', undefined],
      ['b', 0, 'refused', undefined],
      ['c', 0, 'refused', 0],
      ['c', 0, 'refused', 1],
      ['c', 0, 'refused', 2],
      ['c', 0, 'cut', 3],
    ]);
    // The slid face is above (d)'s bound (M0-b-03 N-3): its slide ran on past refused feet, no substitution line.
    expect(areaOf(PADDED_YARD[0])).toBeGreaterThan(boundOf(rep, c[0].face));
    expect(rep.faces.find((f) => f.face === c[0].face)).toMatchObject({ depth: 0, outcome: 'cut', facesAfter: 2 });
    // (One of its blocks also refuses the deep-interior rule's spine, a warning of its own.)
    expect(rep.warnings).toEqual({ W_CUT_SLID: 3, W_DEEP_SPINE_REFUSED: 1 });
    // §5.4: the sink takes the code with its step count, and the report's S8 entry holds it.
    expect(report.finish().stages.map((s) => [s.name, s.warnings])).toEqual([['S8', { W_CUT_SLID: 3, W_DEEP_SPINE_REFUSED: 1 }]]);
  });

  it('cut/commit — the plain rectangle, the proof of its first plan refused at its first lane: the lane barred, the district planned again', { timeout: 120_000 }, () => {
    // The face of the barred lane cuts in its turned frame, which the reader counts as well.
    expect(fixture('cut/commit').run()).toEqual({ 'S8 F-CUT a@attempt>=1': 1, 'S8 F-CUT commit': 1 });
  });

  it('cut/antenna — the small flat town (seed 5): a face whose ring carries a dead-end way’s antenna is split from its tip', { timeout: 300_000 }, () => {
    expect(fixture('cut/antenna').run()).toEqual({ 'S8 F-CUT antenna': 1 });
    const run = ladderChain({ blueprint: ladderSmallFlat(), seed: 5, until: 'S8', override: { S8: { districts: [LADDER_ANTENNA_DISTRICT] } } });
    const rep = (run.model.data.get('infill') as S8Output['infill']).report.districts[0];
    expect(rep.district).toBe(LADDER_ANTENNA_DISTRICT);
    const an = rep.rungs.filter((r) => r.rung === 'antenna' && r.outcome === 'cut');
    expect(an.length).toBe(1);
    // The face's ladder: the reflex pre-cut refused, then the antenna split, before any plan of step 1 (no rung (a) line).
    expect(rep.rungs.filter((r) => r.face === an[0].face).map((r) => [r.rung, r.outcome])).toEqual([
      ['pre', 'refused'],
      ['antenna', 'cut'],
    ]);
    expect(rep.faces.find((f) => f.face === an[0].face)).toMatchObject({ depth: 0, outcome: 'cut', facesAfter: 2 });
  });
});

describe('S8’s warnings in the generation report (§5.4)', () => {
  it('the small flat town (seed 2) through the base chain, S8 on one district: the report’s S8 entry holds every code and count of the district’s record, no other stage any of them', { timeout: 900_000 }, () => {
    const town = { blueprint: ladderSmallFlat(), seed: 2 };
    const s8On = (id: string) => {
      const run = ladderChain({ ...town, until: 'S8', override: { S8: { districts: [id] } } });
      return { id, report: run.report, records: (run.model.data.get('infill') as S8Output['infill']).report.districts };
    };
    // The district is the run's own, never a stored id (the stages before S8 move the districts): of those S6 leaves,
    // the first whose S8 record holds a warning code.
    const districts = ladderChain({ ...town, until: 'S6' }).model.data.get('districts') as { readonly id: string }[];
    let found: ReturnType<typeof s8On> | undefined;
    for (const d of districts) {
      const r = s8On(d.id);
      if (Object.keys(r.records[0]?.warnings ?? {}).length === 0) continue;
      found = r;
      break;
    }
    if (found === undefined) throw new Error(`no district of ${String(districts.length)} leaves a warning code`);
    const { id, report, records } = found;
    expect(report.bugs).toEqual([]);
    expect(records.map((d) => d.district)).toEqual([id]);
    // The record's codes and counts reach the report through the stage's sink, under S8 and under no other stage.
    const held = records[0].warnings;
    expect(report.stages.find((s) => s.name === 'S8')?.warnings).toEqual(held);
    const others = report.stages.filter((s) => s.name !== 'S8');
    expect(others.length).toBeGreaterThan(0);
    for (const s of others) expect([s.name, Object.keys(held).filter((code) => s.warnings[code] !== undefined)]).toEqual([s.name, []]);
  });
});

describe('F-WORK on S8’s cut counters (C-0085)', () => {
  it('work/cut — two districts under cut.recursionDepth floor 2: the recursion stops at depth 2, work_cut with the count, the faces there blocks', { timeout: 120_000 }, () => {
    expect(fixture('work/cut').run()).toEqual({ 'S8 F-WORK work_cut': 2 });
    const out = s8Of(twoDistricts(7), { tables: { workLimits: ladderLowFloor('cut.recursionDepth', 2) } });
    expect(out.infill.report.refused).toEqual([]);
    for (const rep of out.infill.report.districts) {
      expect(rep.workCut).toEqual([{ counter: 'cut.recursionDepth', count: 2, limit: 2 }]);
      const stopped = rep.faces.filter((f) => f.outcome === 'work_cut');
      expect(stopped.length).toBeGreaterThan(0);
      for (const f of stopped) expect(f.depth).toBe(2);
      expect(rep.rungs.filter((r) => r.rung === 'work').length).toBe(stopped.length);
    }
  });
});

describe('the plain district and the reader', () => {
  it('plain/s8 — a 200 m × 150 m rectangle district takes no F-CUT rung beyond (a) at attempt 0, no work_cut', { timeout: 120_000 }, () => {
    expect(fixture('plain/s8').run()).toEqual({});
    const rep = only(s8Of(districtOf([RECT], 1)));
    // (The deep-interior rule's spine lines are §4.6's, not a rung of F-CUT's ladder.)
    const cutBy = rep.rungs.filter((r) => r.rung !== 'deep' && (r.outcome === 'cut' || r.outcome === 'slit' || r.outcome === 'block'));
    expect(cutBy.length).toBeGreaterThan(0);
    for (const r of cutBy) expect([r.rung, r.attempt]).toEqual(['a', 0]);
    expect(rep.warnings['W_CUT_SLID']).toBeUndefined();
    expect(rep.workCut).toEqual([]);
  });

  it('plain/s8-convex — a regular hexagon district (110 m radius; convex, not a rectangle) takes no F-CUT rung beyond (a) at attempt 0, no work_cut (notes row 8)', { timeout: 120_000 }, () => {
    expect(fixture('plain/s8-convex').run()).toEqual({});
    const rep = only(s8Of(districtOf([HEXAGON], 1)));
    const cutBy = rep.rungs.filter((r) => r.rung !== 'deep' && (r.outcome === 'cut' || r.outcome === 'slit' || r.outcome === 'block'));
    expect(cutBy.length).toBeGreaterThan(10);
    for (const r of cutBy) expect([r.rung, r.attempt]).toEqual(['a', 0]);
    expect(rep.rungs.filter((r) => r.rung !== 'deep' && r.outcome === 'refused')).toEqual([]);
    expect(rep.warnings['W_CUT_SLID']).toBeUndefined();
    expect(rep.workCut).toEqual([]);
  });

  it('readS8 counts a rung where it took: refusals, attempt-0 cuts and the deep spine are not counted; W_CUT_SLID summed; work_cut per record', () => {
    const line = (rung: string, outcome: string, attempt = 0) => ({ face: 'f', rung, attempt, outcome });
    const district = (rungs: ReturnType<typeof line>[], warnings: Record<string, number>, workCut: unknown[]) => ({ district: 'd', rungs, warnings, workCut });
    const t: Record<string, number> = {};
    ladderReadS8(t, {
      infill: {
        report: {
          refused: [],
          districts: [
            district([line('pre', 'refused'), line('pre', 'cut'), line('antenna', 'none'), line('antenna', 'slit'), line('a', 'cut'), line('a', 'refused', 1), line('a', 'cut', 2), line('b', 'refused'), line('b', 'cut'), line('c', 'cut'), line('d', 'block'), line('deep', 'cut'), line('unresolved', 'block'), line('commit', 'cut', 1), line('commit', 'none', 2)], { W_CUT_SLID: 3, W_DEEP_SPINE_REFUSED: 4 }, [{}, {}]),
            district([line('a', 'slit', 1)], { W_CUT_SLID: 2 }, []),
          ],
        },
      } as never,
    });
    expect(t).toEqual({ 'S8 F-CUT pre': 1, 'S8 F-CUT antenna': 1, 'S8 F-CUT a@attempt>=1': 2, 'S8 F-CUT b': 1, 'S8 F-CUT d': 1, 'S8 F-CUT commit': 1, 'S8 F-CUT W_CUT_SLID': 5, 'S8 F-WORK work_cut': 2 });
  });
});
