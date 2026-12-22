// fold.mts <kind> <plat> <in.json> <out.json> — the folds that belong to the tree's own harnesses, called with every record of a
// run at once (fold.py has already shown that each piece is there once, whole and of one tree). In: { files, whole, tree, stamp };
// files is the pieces' data in the plan's order. Out: { summary, problems, reds, notes, lines }:
//   problems  a piece that contradicts itself or its order: the fold is refused, nothing is written
//   reds      what did not pass, each by name: the fold stands, its verdict is red
//   notes     what the harness reports and does not judge
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [kind, plat, inPath, outPath] = process.argv.slice(2);
const inp = JSON.parse(readFileSync(inPath, 'utf8'));
const load = (p: string): Promise<any> => import(pathToFileURL(join(plat, p)).href);
const data = inp.files.map((f: any) => ({ id: f.id, spec: f.spec, exit: f.exit, d: JSON.parse(readFileSync(f.path, 'utf8')) }));
const problems: string[] = [];
const reds: string[] = [];
const notes: string[] = [];
const lines: string[] = [];
let summary: any = null;
let extra: any = {};
// a piece's exit and its data must agree: 0 with a failure in it is a red in a green file
const agree = (p: any, red: boolean): void => {
  if (p.exit !== null && (p.exit === 0) === red) problems.push(`piece ${p.id}: exit ${p.exit}, and it holds ${red ? 'a failure' : 'none'}`);
};
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const sorted = (o: any): unknown => (o === undefined ? null : Object.entries(o).sort());

if (kind === 'fusion') {
  const b = await load('bench/src/fusion/index.ts');
  const records: any[] = [];
  for (const p of data) {
    const want = p.spec.seeds.flatMap((s: number) => b.RUN_KINDS.map((r: string) => `${s} ${r}`));
    const got = p.d.records.map((r: any) => `${r.seed} ${r.run}`);
    if (!same(want, got)) problems.push(`piece ${p.id}: holds the runs [${got.join(', ')}], its order was [${want.join(', ')}]`);
    records.push(...p.d.records);
    agree(p, p.d.records.some((r: any) => r.bugs.length > 0 || r.restarts > 0 || r.hausdorff.beyond > 0 || r.faces.s8Refused > 0 || r.hausdorff.s9Refused > 0 || r.hausdorff.kerbReads > 0));
  }
  for (const r of records) {
    const at = `seed ${r.seed} ${r.run}`;
    const h = r.hausdorff;
    // the record against itself: the counts a verdict reads against the lists they were counted from
    const over = Math.max(0, ...h.missCm, ...h.misses.map((m: any) => m.cm ?? 0));
    if (h.beyond === 0 && (over > b.S8S9_BOUND_CM || (h.maxCm ?? 0) > b.S8S9_BOUND_CM)) problems.push(`${at}: 0 blocks beyond the bound, but a distance of ${Math.max(over, h.maxCm ?? 0)} cm`);
    if (h.zero + h.missCm.length > h.compared) problems.push(`${at}: ${h.zero} exact blocks and ${h.missCm.length} misses of ${h.compared} compared`);
    if (r.faces.s8Refused !== r.refusals.s8 || h.s9Refused !== r.refusals.s9 || h.kerbReads !== r.refusals.kerbReads) problems.push(`${at}: its refusal census is not its counts`);
    const again = Object.values(r.invocations as Record<string, number>).reduce((n, x) => n + Math.max(0, x - 1), 0);
    if (r.restarts === 0 && again > 0) problems.push(`${at}: 0 restarts, but a stage ran ${again + 1} times`);
    for (const x of r.bugs) reds.push(`${at}: bug ${JSON.stringify(x).slice(0, 200)}`);
    if (r.restarts > 0) reds.push(`${at}: ${r.restarts} restarts`);
    if (h.beyond > 0) reds.push(`${at}: ${h.beyond} blocks beyond ${b.S8S9_BOUND_CM.toFixed(2)} cm (largest ${h.maxCm} cm)`);
    if (r.faces.s8Refused > 0) reds.push(`${at}: S8 refused ${r.faces.s8Refused} faces`);
    if (h.s9Refused > 0 || h.kerbReads > 0) reds.push(`${at}: ${h.s9Refused} S9 unions and ${h.kerbReads} kerb reads refused`);
    if (r.strips.crossings > 0) reds.push(`${at}: ${r.strips.crossings} lanes in a wall strip`);
    for (const x of r.roads) if (x.leaving !== x.n) reds.push(`${at}: ${x.leaving} roads leave walled stage ${x.k}, not ${x.n}`);
    if (h.driftBeyond > 0) notes.push(`${at}: ${h.driftBeyond} drift blocks beyond the bound`);
  }
  if (problems.length === 0) {
    const small = inp.whole.size === 'test';
    const seeds = inp.whole.seeds;
    const sizes = { from: seeds[0], seeds: seeds.length, runs: [...b.RUN_KINDS], frameHa: small ? 900 : null, walledHa: small ? 30 : null };
    const report = b.foldReport(sizes, records);
    const stamps = b.foldStamps(records);
    summary = { ...b.summaryOf(report, stamps), stamp: inp.stamp };
    for (const [k, v] of Object.entries(report.verdicts)) if (v === false) reds.push(`the harness's verdict ${k}: fail`);
    if (!report.pass && reds.length === 0) reds.push('the harness says FAIL');
    extra = { report };
    for (const s of report.runs) lines.push(`${s.run}: ${s.seeds} seeds, restarts ${s.restarts.total}, bugs ${s.bugs.entries}; S8 = S9 beyond the bound ${s.s8s9.beyond} of ${s.s8s9.compared}, exact ${(100 * s.s8s9.exactShare).toFixed(2)} %; junctions p5 ${s.junction.pooled.p5.toFixed(1)}, median ${s.junction.pooled.median.toFixed(1)}`);
    lines.push(`verdicts ${JSON.stringify(report.verdicts)}; ${JSON.stringify(b.longRunOf(sizes))}`);
  }
} else if (kind === 'site') {
  const b = { ...(await load('bench/src/site/index.ts')), ...(await load('bench/src/site/anchor.ts')) };
  const fixtures = b.SITE_FIXTURES.map((f: any) => f.name);
  const configs = ['default', 'coarse'];
  const by = new Map<string, any>();
  for (const p of data) {
    if (p.d.results === undefined) {
      problems.push(`piece ${p.id}: has no raw stage times (a report of longrun.sh, not a piece of run.py)`);
      continue;
    }
    const want = p.spec.seeds.flatMap((s: number) => fixtures.flatMap((f: string) => configs.map((c) => `${f} ${c} ${s}`)));
    const got = p.d.results.map((x: any) => `${x.record.fixture} ${x.record.config} ${x.record.seed}`);
    if (!same(want, got)) problems.push(`piece ${p.id}: holds [${got.join(', ')}], its order was [${want.join(', ')}]`);
    agree(p, p.d.results.some((x: any) => Object.keys(x.record.refusals).length > 0 || x.record.bugs.length > 0));
    for (const x of p.d.results) by.set(`${x.record.fixture} ${x.record.config} ${x.record.seed}`, x);
  }
  for (const [at, { record: r, times }] of by) {
    for (const [s, o] of Object.entries(r.stages)) {
      const refused = r.refusals[s] !== undefined;
      if (String(o).startsWith('refused') !== refused) problems.push(`${at}: stage ${s} is '${o}', its refusal list says ${refused ? 'refused' : 'nothing'}`);
      if (o === 'ok' && !Number.isFinite(times[s])) problems.push(`${at}: stage ${s} ran and has no time`);
    }
    for (const [s, x] of Object.entries(r.refusals as Record<string, any>)) reds.push(`${at}: ${s} refused ${x.code}: ${String(x.detail).slice(0, 160)}`);
    if (Object.keys(r.refusals).length === 0) for (const x of r.bugs) reds.push(`${at}: bug ${JSON.stringify(x).slice(0, 200)}`);
  }
  if (problems.length === 0) {
    const seeds: number[] = inp.whole.seeds;
    // the monolithic run's order: per fixture, per configuration, per seed
    const results = fixtures.flatMap((f: string) => configs.flatMap((c) => seeds.map((s) => by.get(`${f} ${c} ${s}`))));
    const report = b.foldReport(inp.whole.size, seeds[0], seeds.length, fixtures, configs, results.map((x: any) => x.record));
    const timing = fixtures.flatMap((f: string) => configs.map((c) => b.foldTimes(f, c, results.filter((x: any) => x.record.fixture === f && x.record.config === c).map((x: any) => x.times), 'informative')));
    summary = b.summaryOf(report, timing, b.anchorOf(plat, report.records, inp.tree));
    for (const g of report.groups) for (const [k, v] of Object.entries(g.bars as Record<string, any>)) if (v.verdict !== 'pass') (v.verdict === 'fail' ? reds : notes).push(`${g.fixture} ${g.config}: the harness's bar ${k}: ${v.verdict}`);
    for (const [k, v] of Object.entries(report.verdicts)) if (v !== 'pass') reds.push(`the harness's verdict ${k}: ${v}`);
    if (!report.pass && reds.length === 0) reds.push('the harness says FAIL');
    extra = { report, timing };
    lines.push(`${results.length} derivations, verdicts ${JSON.stringify(report.verdicts)}`);
  }
} else if (kind === 'edge') {
  const { EDGE_FIXTURES } = await load('packages/testkit/src/edge/index.ts');
  const { mergeSummary, SUMMARY_PATH } = await load('packages/testkit/test/edge/support.ts');
  const built = EDGE_FIXTURES.filter((f: any) => f.milestone === undefined);
  const n = inp.whole.seeds;
  const per = new Map<number, any>();
  for (const p of data) {
    const d = p.d;
    if (d.index !== p.spec.index || d.from !== p.spec.from || d.seeds !== p.spec.n || d.id !== built[p.spec.index]?.id) problems.push(`piece ${p.id}: holds ${d.id} (${d.index}) from ${d.from}, ${d.seeds} seeds; its order was ${built[p.spec.index]?.id ?? 'no built fixture'} (${p.spec.index}) from ${p.spec.from}, ${p.spec.n}`);
    const c = d.counts;
    const bad = c.crash + c.hang + c.offOutcome;
    const good = c.absorbed + c.laddered + c['left-out'] + c['refused-safe'] + c['refused-lawful'] + c.defined + c.off;
    if (bad !== d.failures.length) problems.push(`piece ${p.id}: counts ${bad} failures and lists ${d.failures.length}: ${d.failures[0] ?? ''}`);
    if (good + bad !== d.seeds) problems.push(`piece ${p.id}: ${good + bad} outcomes for ${d.seeds} seeds`);
    if (c.lawfulRefusals !== d.lawful.length) problems.push(`piece ${p.id}: counts ${c.lawfulRefusals} lawful refusals and lists ${d.lawful.length}: ${d.lawful[0] ?? ''}`);
    agree(p, d.failures.length > 0 || d.lawful.length > 0);
    reds.push(...d.failures.map((x: string) => x.slice(0, 260)), ...d.lawful.map((x: string) => `lawful refusal: ${x.slice(0, 260)}`));
    const m = per.get(d.index) ?? { id: d.id, seeds: 0, counts: Object.fromEntries(Object.keys(c).map((k) => [k, 0])), failures: [], rungs: {}, lawful: [] };
    m.seeds += d.seeds;
    for (const [k, v] of Object.entries(c as Record<string, number>)) m.counts[k] += v;
    per.set(d.index, m);
  }
  const lacking = built.map((_: any, i: number) => i).filter((i: number) => !per.has(i));
  if (inp.whole.complete && lacking.length > 0) problems.push(`the tree has ${built.length} built fixtures; none of the pieces holds ${lacking.map((i: number) => built[i].id).join(', ')}`);
  for (const m of per.values()) if (m.seeds !== n) problems.push(`${m.id}: ${m.seeds} seeds of ${n}`);
  if (problems.length === 0) {
    summary = mergeSummary(null, [...per.values()], n);
    if (summary.coverage.problems > 0) reds.push(`the edge table's own coverage has ${summary.coverage.problems} problems`);
    const old = JSON.parse(readFileSync(SUMMARY_PATH, 'utf8'));
    const moved = Object.keys({ ...old.fixtures, ...summary.fixtures }).filter((k) => !same(sorted(old.fixtures[k]), sorted(summary.fixtures[k])));
    lines.push(`totals ${JSON.stringify(summary.totals)}`, moved.length === 0 ? 'every fixture counts as in the committed summary' : `${moved.length} fixtures count otherwise than in the committed summary: ${moved.slice(0, 20).join(', ')}`);
  }
} else if (kind === 'determinism') {
  const b = await load('bench/src/determinism/index.ts');
  const ofSeeds: string[] = [];
  const { compareCrossHostRuns } = await load('packages/testkit/src/index.ts');
  const cfg = { ...b.defaultConfig(), seeds: inp.whole.seeds, pairs: inp.whole.pairs, checks: inp.whole.checks, legs: inp.whole.legs, size: inp.whole.size, jobs: 1, timing: false };
  for (const p of data) {
    const d = p.d;
    const asked = p.spec.pair || p.spec.check ? [p.spec.seed] : [];
    if (!same(d.crosshost.seeds, [p.spec.seed]) || !same(d.seeds.map((s: any) => s.seed), asked)) problems.push(`piece ${p.id}: holds cross-host seeds [${d.crosshost.seeds}] and in-process seeds [${d.seeds.map((s: any) => s.seed)}], its order was seed ${p.spec.seed}`);
    if (d.seeds.length > 0 && ((d.seeds[0].pairs !== null && d.seeds[0].pairs !== undefined && d.seeds[0].pairs.length > 0) !== p.spec.pair || (d.seeds[0].checks !== null) !== p.spec.check)) problems.push(`piece ${p.id}: its pair or check runs are not the ones ordered`);
    for (const r of d.crosshost.runs) {
      if (r.status !== 'ran') {
        problems.push(`piece ${p.id}: the run ${r.leg}/${r.workers} was ordered and is '${r.status}': ${r.reason ?? ''}`);
        continue;
      }
      if (!r.cells?.length || r.cells.some((c: any) => c.seed !== p.spec.seed) || r.cells.length !== d.crosshost.cellsPerRun) problems.push(`piece ${p.id}: the run ${r.leg}/${r.workers} has ${r.cells?.length ?? 0} cells of ${d.crosshost.cellsPerRun}`);
    }
    // judged again from its own cells and counts: a piece whose stored verdict is another one was edited or cut
    const one = { ...cfg, seeds: [p.spec.seed], pairs: p.spec.pair ? 1 : 0, checks: p.spec.check ? 1 : 0 };
    const c = compareCrossHostRuns({ fixture: d.crosshost.fixture, source: d.crosshost.source, seeds: d.crosshost.seeds, stages: d.crosshost.stages, timing: false }, d.crosshost.runs);
    const again = b.buildReport(one, c, d.seeds);
    if (again.verdict !== d.report.verdict || !same(again.failures, d.report.failures)) problems.push(`piece ${p.id}: says ${d.report.verdict}, its own cells say ${again.verdict} (${again.failures.join('; ') || 'nothing failed'})`);
    // one seed alone can fail a clause that is the whole run's (every pair unmoved, C-0280): named, and red only with the whole
    for (const f of again.failures) ofSeeds.push(`seed ${p.spec.seed}: ${f}`);
  }
  if (problems.length === 0) {
    const f = b.fixtureOf(cfg);
    const runs = cfg.legs.flatMap((leg: string) => cfg.workers.map((w: string) => b.joinRuns(data.map((p: any) => p.d.crosshost.runs.find((r: any) => r.leg === leg && r.workers === w)))));
    const crosshost = compareCrossHostRuns({ fixture: f.id, source: f.source, seeds: f.seeds, stages: f.stages, timing: false }, runs);
    const seeds = data.flatMap((p: any) => p.d.seeds);
    const asRun = b.buildReport(cfg, crosshost, seeds);
    // the bar is five legs: those not ordered here stand in the record as blocked, so that one leg alone never reads 'pass'
    const all = b.defaultConfig().legs.flatMap((leg: string) => cfg.workers.map((workers: string) => runs.find((r: any) => r.leg === leg && r.workers === workers) ?? { leg, workers, status: 'blocked', reason: 'not ordered on this machine' }));
    const five = compareCrossHostRuns({ fixture: f.id, source: f.source, seeds: f.seeds, stages: f.stages, timing: false }, all);
    const report = b.buildReport({ ...cfg, legs: b.defaultConfig().legs }, five, seeds);
    summary = { ...b.summaryOf(report), stamp: inp.stamp };
    (report.verdict === 'fail' ? reds : notes).push(...ofSeeds);
    if (report.verdict === 'fail') reds.push(...report.failures);
    if (report.verdict === 'incomplete') notes.push('verdict incomplete: this machine has one of the five legs (C-0268 (11)); never a pass, the Mac completes it');
    extra = { report, asRun };
    lines.push(...b.reportLines(report));
  }
} else throw new Error(`no fold for ${kind}`);

writeFileSync(outPath, JSON.stringify({ summary, problems, reds: [...new Set(reds)], notes, lines, extra }));
process.exit(0);
