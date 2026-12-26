exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
D='packages/layout/test/infill/'
sub(D+'fabric/support.ts',[
("import { cutCells, granularityBands, runS8, spineWidthsOf, type S8District, type S8Input } from '../../../src/index.js';","import { BENT_CUT, BentCutFabric, cutCells, granularityBands, runS8, spineWidthsOf, type S8District, type S8Input } from '../../../src/index.js';"),
('''/** A lattice point. */
export function P(''','''/**
 * S8's input with the ladder on the arena in the place of its registered fabric: for a test that sets one of that ladder's faults,
 * reads its count of calls or compares a plan with it.
 */
export const ARENA: Pick<S8Input, 'fabrics'> = { fabrics: new Map([[BENT_CUT, BentCutFabric]]) };

/** A lattice point. */
export function P('''),
])
# batchDoor
sub(D+'fabric/batchDoor.test.ts',[
("import { GROUND, twoDistricts, type Fixture } from './support.js';","import { ARENA, GROUND, twoDistricts, type Fixture } from './support.js';"),
('''/** The fixture's S8 under the runner, by `route`. */
function underRunner(route: 'door' | 'plain', opts: { floors?: Floors; workLimits?: WorkLimitsTable } = {}) {
  const f = twoDistricts();
  const input: S8Input = opts.workLimits === undefined ? f.input : { ...f.input, tables: { workLimits: opts.workLimits } };
''','''/**
 * S8's two forms, with the batches each asks for a district whose every batch is refused: the ladder on the arena one, the
 * registered fabric its plan's (each district of the fixture is a group of its own) and then the ladder's.
 */
const FORMS = [['the registered fabric', {}, 2], ['the ladder on the arena', ARENA, 1]] as const;

/** The fixture's S8 under the runner, by `route`. */
function underRunner(route: 'door' | 'plain', opts: { floors?: Floors; workLimits?: WorkLimitsTable; form?: Pick<S8Input, 'fabrics'> } = {}) {
  const f = twoDistricts();
  const input: S8Input = { ...f.input, ...opts.form, ...(opts.workLimits === undefined ? {} : { tables: { workLimits: opts.workLimits } }) };
'''),
("  it('with a floor for `block` injected the row reads pass, counted once per committed district batch; the batches’ kernel work is charged under cut.kernelCalls', { timeout: 300_000 }, () => {\n    const r = underRunner('door', { floors: MET });",
 "  it.each(FORMS)('with a floor for `block` injected the row reads pass, counted once per committed district batch; the batches’ kernel work is charged under cut.kernelCalls: %s', { timeout: 300_000 }, (_, form) => {\n    const r = underRunner('door', { floors: MET, form });"),
("    expect(underRunner('door').floor).toEqual(","    expect(underRunner('door', { form }).floor).toEqual("),
("  it('with a floor no block meets every district is refused with the kernel’s code, nothing of it committed, and the row reads failed (M0-x-02’s note 32)', { timeout: 300_000 }, () => {\n    const r = underRunner('door', { floors: UNMET });",
 "  it.each(FORMS)('with a floor no block meets every district is refused with the kernel’s code, nothing of it committed, and the row reads failed (M0-x-02’s note 32): %s', { timeout: 300_000 }, (_, form, batches) => {\n    const r = underRunner('door', { floors: UNMET, form });"),
("pass: false, count: 2 });","pass: false, count: 2 * batches });"),
("  it('the batch keeps its own work limit through the door, and passing it is counted as S8’s work-limit hit', { timeout: 300_000 }, () => {","  it.each(FORMS)('the batch keeps its own work limit through the door, and passing it is counted as S8’s work-limit hit: %s', { timeout: 300_000 }, (_, form, batches) => {"),
("underRunner('door', { workLimits: parseWorkLimits(raw) });","underRunner('door', { workLimits: parseWorkLimits(raw), form });"),
("expect(r.report.kernel.workLimitHits).toBe(2);\n    expect(r.s8.work['cut.kernelCalls']).toBe(10);","expect(r.report.kernel.workLimitHits).toBe(2 * batches);\n    expect(r.s8.work['cut.kernelCalls']).toBeGreaterThanOrEqual(10 * batches);"),
("  it('a door that runs the batch’s callback and then refuses: every width of the refused run gone, the entries and their order kept', { timeout: 300_000 }, () => {","  it.each(FORMS)('a door that runs the batch’s callback and then refuses: every width of the refused run gone, the entries and their order kept: %s', { timeout: 300_000 }, (_, form, batches) => {"),
("const asked: { spec: object; ran: number }[] = [];","const asked: { spec: object; ran: number; ok: boolean }[] = [];"),
("asked.push({ spec, ran: r.ok ? f.widths.size - before.length : -1 });","asked.push({ spec, ran: f.widths.size - before.length, ok: r.ok });"),
("runS8(f.input, { report: undefined, batch } as never);","runS8({ ...f.input, ...form }, { report: undefined, batch } as never);"),
("    // Each batch was asked as S8's own — its scope and its limit — and had written lanes' widths when it was refused.\n","    // Each batch was asked as S8's own — its scope and its limit. The arena's ladder, each district's last, had written lanes' widths when\n    // it was refused; a plan writes none before its batch stands.\n"),
("order.map((id) => ({ key: GROUND,","order.flatMap((id) => Array.from({ length: batches }, () => id)).map((id) => ({ key: GROUND,"),
("    for (const x of asked) expect(x.ran).toBeGreaterThan(0);\n","    expect(asked.every((x) => x.ok)).toBe(true);\n    asked.forEach((x, i) => ((i + 1) % batches === 0 ? expect(x.ran).toBeGreaterThan(0) : expect(x.ran).toBe(0)));\n"),
])
sub(D+'fabric/cells.test.ts',[
("import { runFixture, twoDistricts } from './support.js';","import { ARENA, runFixture, twoDistricts } from './support.js';"),
("      expect(() => runFixture(f, { tables: { cut: cutWith(row, cell, 'unset') } })).toThrow(`BentCutFabric: cut/${row}/${cell} is not a number`);\n","      const tables = { cut: cutWith(row, cell, 'unset') };\n      expect(() => runFixture(f, { tables })).toThrow(`plan/ladder: cut/${row}/${cell} is not a number`);\n      expect(() => runFixture(f, { tables, ...ARENA })).toThrow(`BentCutFabric: cut/${row}/${cell} is not a number`);\n"),
])
sub(D+'fabric/registry.test.ts',[
("BentCutFabric, BENT_CUT, BLOCK_FLOOR_ROW, createRegistry,","BentCutFabric, BENT_CUT, BLOCK_FLOOR_ROW, createRegistry, PlannedFabric,"),
("its ladders and laws, and its registration in a StrategyRegistry; BentCutFabric under `bent-cut`.","its ladders and laws, and its registration in a StrategyRegistry; PlannedFabric under `bent-cut`."),
("'perpendicularSlide', 'substitution']);","'perpendicularSlide', 'substitution', 'commit']);"),
("    reg.fabric.set(BENT_CUT, BentCutFabric);\n    expect(reg.fabric.get('bent-cut')).toBe(BentCutFabric);","    reg.fabric.set(BENT_CUT, PlannedFabric);\n    expect(reg.fabric.get('bent-cut')).toBe(PlannedFabric);"),
('''  it('BentCutFabric: registered for bent-cut; levelledUnits [] and terracedEdges true at M0 (their readers are M3a’s)', { timeout: 120_000 }, () => {
    expect(BASE_FABRICS.get('bent-cut')).toBe(BentCutFabric);
    expect(BentCutFabric.levelledUnits({} as never, [], [])).toEqual([]);
    expect(BentCutFabric.terracedEdges).toBe(true);
    expect(typeof BentCutFabric.partition).toBe('function');
''','''  it('PlannedFabric: registered for bent-cut, alone; levelledUnits [] and terracedEdges true at M0 (their readers are M3a’s), as BentCutFabric’s; it alone cuts districts together', { timeout: 120_000 }, () => {
    expect([...BASE_FABRICS]).toEqual([['bent-cut', PlannedFabric]]);
    for (const fabric of [PlannedFabric, BentCutFabric]) {
      expect(fabric.levelledUnits({} as never, [], [])).toEqual([]);
      expect(fabric.terracedEdges).toBe(true);
      expect(typeof fabric.partition).toBe('function');
    }
    expect([typeof PlannedFabric.partitionAll, BentCutFabric.partitionAll]).toEqual(['function', undefined]);
    // A district of another fabric is a programming error, as it is BentCutFabric's.
    for (const fabric of [PlannedFabric, BentCutFabric]) expect(() => fabric.partition({ id: 'district:x', fabric: 'other' } as never, [], { ways: new Map(), lineage: [1, 2] } as never, {}, {} as never)).toThrow('asks for fabric \\'other\\', not bent-cut');
'''),
])
sub(D+'fabric/needle.test.ts',[
("import { arenaWays, CELLS,","import { ARENA, arenaWays, CELLS,"),
("    return { f, out: runFixture(f, faults === undefined ? {} : { faults }) };","    return { f, out: runFixture(f, faults === undefined ? ARENA : { ...ARENA, faults }) };"),
("  // The needle wedge's first cut is the antenna split, refused 'needle' by its second child: the run's second needle read.\n","  // On the arena's ladder, whose fault it is; the plan's own reading is held in test/infill/plan/ladder.test.ts ('kerb-unread').\n  // The needle wedge's first cut is the antenna split, refused 'needle' by its second child: the run's second needle read.\n"),
])
t=open(R+D+'fabric/live-subset.test.ts').read()
import re
t=t.replace("import { runFixture, twoDistricts } from './support.js';","import { ARENA, runFixture as runForm, twoDistricts, type Fixture } from './support.js';")
t=t.replace("import { addressOf, lineageHash,","import { addressOf, lineageHash,")
a="describe('S8 beside retired live entries: the subset mint lists each entry once (F1 of check M0-d-05a S2; J741)', () => {\n"
assert t.count(a)==1
t=t.replace(a,'''/**
 * Both of S8's forms are held to (P-a), (P-b) and (P-d). (P-c) is the arena's ladder's alone: the plan asks the mint only where an
 * id or a lineage is taken, and hands it the whole list.
 */
describe.each([['the ladder on the arena', ARENA], ['the registered fabric', {}]] as const)('S8 beside retired live entries: the subset mint lists each entry once (F1 of check M0-d-05a S2; J741): %s', (form, fabrics) => {
  const runFixture = (f: Fixture, patch: Partial<S8Input> = {}): S8Output => runForm(f, { ...fabrics, ...patch });
''')
t=t.replace("  it('(P-c) every one-record","  it.runIf(form === 'the ladder on the arena')('(P-c) every one-record")
t=t.replace("import { describe, expect, it, vi } from 'vitest';\n","import { describe, expect, it, vi } from 'vitest';\nimport type { S8Input, S8Output } from '../../../src/index.js';\n",1)
open(R+D+'fabric/live-subset.test.ts','w').write(t)
