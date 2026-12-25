#!/usr/bin/env python3
"""mut.py <mirror dir name> <id>... : the closing checker's own mutants of M0-c-02 S10, one at a time in one mirror.
Each: the old text must stand exactly once in the mirror's file; replaced; the pin files run at one worker; the file
restored by copy from the tree and compared. One .rc and one .json (red tests) a mutant under mut/. Resumable."""
import hashlib, json, os, shutil, subprocess, sys

D = '/home/user/maps-scratch/waves/check-M0-c-02/s10'
TREE = '/home/user/maps-architecture/plat'
S = 'packages/layout/src/enceinte/'
T = 'packages/layout/test/enceinte/'
PINS = [T + f for f in ('laid.test.ts', 'words.test.ts', 'exact-lines.test.ts', 'strips.test.ts', 'fwall.test.ts', 'trace.test.ts', 'commit.test.ts')]
EX = [T + 'exact-lines.test.ts']

M = {
  # LINE 1, in the test's mirror of the call
  'A1': (T + 'exact-lines.test.ts', "const b = buffer([[...trace, trace[0]]], w, joins, 'round', { by: 'exact' });", "const b = buffer([[...trace, trace[0]]], w + 5, joins, 'round', { by: 'exact' });", EX, 'LINE 1: the width off by 5 cm (the mirror of the call)'),
  'A2': (T + 'exact-lines.test.ts', "joins: 'round' | 'miter' = 'round'", "joins: 'round' | 'miter' = 'miter'", EX, 'LINE 1: mitred for round joins (the mirror of the call)'),
  'A3': (T + 'exact-lines.test.ts', "outer: rings.filter((r) => !insideRing(trace, r[0])) };", "outer: [...rings.filter((r) => !insideRing(trace, r[0])), ...(trace.length === 12 && w === 1500 && trace[5].x === 1200 ? [metres([[-11, 131], [11, 131], [11, 149], [-11, 149]])] : [])] };", EX, 'LINE 1: the pocket kept (the mirror of the call)'),
  # the same two in the SOURCE (the checker's own: is the call itself held?)
  'A4': (S + 'strips.ts', "const b = buffer([closedTrace], w, 'round', 'round', { by: 'exact' });", "const b = buffer([closedTrace], w, 'miter', 'round', { by: 'exact' });", PINS, 'own: strips.ts `lines` mitred'),
  'A5': (S + 'strips.ts', "const b = buffer([closedTrace], w, 'round', 'round', { by: 'exact' });", "const b = buffer([closedTrace], w + 5, 'round', 'round', { by: 'exact' });", PINS, 'own: strips.ts `lines` 5 cm wide'),
  # LINE 2
  'B1': (S + 'strips.ts', "s.halfWidthCm, 'round', 'flat', { by: 'exact' });", "s.halfWidthCm, 'round', 'flat');", PINS, 'LINE 2: corridorRings without the option'),
  'B2': (S + 'strips.ts', "const b = buffer([closedTrace], w, 'round', 'round', { by: 'exact' });", "const b = buffer([closedTrace], w, 'round', 'round');", PINS, 'LINE 2: `lines` without the option'),
  # LINE 3
  'C1': (S + 'trace.ts', "(laid === undefined ? boundary : laid.edge).map((p) => lat(p))", "(laid === undefined ? boundary : laid.line).map((p) => lat(p))", PINS, 'LINE 3: the band held against the line itself'),
  'C1b': (S + 'trace.ts', "(laid === undefined ? boundary : laid.edge).map((p) => lat(p))", "(boundary).map((p) => lat(p))", PINS, 'LINE 3: the band held against the boundary argument'),
  'C2': (S + 'commit.ts', "    if (r.ok) return told(r, course);", "    if (r.ok) return told({ ...r, value: { ...r.value, slice } }, course);", PINS, 'LINE 3: the slice returned with its old gates'),
  'C3': (S + 'commit.ts', "course = { ...course, laid: false, why: `${r.code} ${r.detail}` };", "course = { ...course, laid: false, why: null };", PINS, 'LINE 3: the reason of a fallback dropped (a refused batch)'),
  'C3b': (S + 'commit.ts', "report: { laid: false, why, held: c.held, furtherCrossings: further } });", "report: { laid: false, why: null, held: c.held, furtherCrossings: further } });", PINS, 'LINE 3: the reason of a fallback dropped (the street, the gate)'),
  'C3c': (S + 'commit.ts', "if ('why' in c) return { laid: null, report: { laid: false, why: c.why, held: [], furtherCrossings: 0 } };", "if ('why' in c) return { laid: null, report: { laid: false, why: null, held: [], furtherCrossings: 0 } };", PINS, 'LINE 3: the reason of a fallback dropped (the course\'s own)'),
  'C4': (S + 'commit.ts', "    frame: { ring: site.frameRing, clearanceCm: stripWidths(site.tables.table('walls').row('era.default')).outer },\n", "", PINS, 'LINE 3: the call without `frame`'),
  'C4b': (S + 'commit.ts', "clearanceCm: stripWidths(site.tables.table('walls').row('era.default')).outer },", "clearanceCm: stripWidths(site.tables.table('walls').row('era.default')).inner },", PINS, 'own: the clearance the inner strip\'s width'),
  'C5': (S + 'trace.ts', "  if (sharp !== undefined) return {", "  if (sharp !== undefined && n < 0) return {", PINS, 'LINE 3: the laid gate\'s angle unread'),
  'C6': (S + 'trace.ts', "  if (defect !== null) return { ok: false, code: 'E_SELF_INTERSECT', detail: defect === 'core' ? 'laid:", "  if (defect !== null && line.length < 0) return { ok: false, code: 'E_SELF_INTERSECT', detail: defect === 'core' ? 'laid:", PINS, 'LINE 3: the laid line\'s self-touch and core unread'),
  'C6b': (S + 'trace.ts', "  const defect = defectOf(line, core);\n  if (defect !== null) return {", "  const defect = defectOf(line, []);\n  if (defect !== null) return {", PINS, 'LINE 3: the laid line\'s core unread'),
  'C7': (S + 'commit.ts', "    const r = k.tx(l1Spec(arena, STAGES.S5), (o) => wallOf(s, partsOfBatch(k, o), arena, water, plaza, extra));\n    return r.ok ? { ok: true, value: r.value.value as Stage1Wall, warnings: r.warnings } : err(r.code, r.detail);", "    return wallOf(s, k, arena, water, plaza, extra);", PINS, 'LINE 3: trace and strips two batches'),
  'C8': (S + 'commit.ts', "  if (lost >= 0) return not(", "  if (lost >= 0 && further < 0) return not(", PINS, 'LINE 3: a street off its own gate is no ground to fall back'),
  'C9': (S + 'commit.ts', "  const first = form(slice, {});", "  const first = form(laid === null ? slice : laid.slice, {});", PINS, 'LINE 3: the way back on the moved slice'),
  'C10': (S + 'commit.ts', "${String(Math.round(q.y))}`)).size;", "${String(Math.round(q.y))}`)).size * 0;", PINS, 'LINE 3: the further crossings uncounted'),
  'C11': (S + 'trace.ts', "    course: laid === undefined ? null : { laid: true, why: null, held: [], furtherCrossings: 0 },", "    course: null,", PINS, 'LINE 3: traceBase writes no `laid` true'),
  'C14': (S + 'trace.ts', "  if (wetAt >= 0) {", "  if (wetAt >= 0 && laid === undefined) {", PINS, 'LINE 3: the wet sides unread before the commit on a laid line'),
  'C15': (S + 'trace.ts', "  if (over.length > 0) {", "  if (over.length > 0 && laid === undefined) {", PINS, 'LINE 3: the band unread before the commit on a laid line'),
  'C16': (S + 'trace.ts', ".filter((i) => sideDeparture(line[i], line[i + 1 === line.length ? 0 : i + 1], ring0, limit) > limit);", ";", PINS, 'LINE 3: the short side at 39.95 m refused by the bound'),
  'C17': (S + 'commit.ts', "export const OWN_CROSSING_CM = 60;", "export const OWN_CROSSING_CM = 600;", PINS, 'own: a street\'s crossing 6 m off still its gate\'s'),
  'C19': (S + 'commit.ts', "  return told(second.ok ? second : first, course);", "  return second.ok ? second : first;", PINS, 'LINE 3: the report of a fallback dropped whole'),
  'C20': (S + 'commit.ts', "    stops.push({ kind: 'way', gate: t.gates[i].id, at: g.at, path, halfWidthCm: half });", "    stops.push({ kind: 'way', gate: t.gates[i].id, at: g.at, path, halfWidthCm: half });\n    void 0;", PINS, 'control: a change that changes nothing (must be GREEN)'),
  'C21': (S + 'trace.ts', ": { ring: [...laid.line], crossings: [...laid.crossings], keep: new Set(laid.crossings.flatMap((c) => [key(c.entry), key(c.exit)])) };", ": crossWater(withGates([...laid.line], gateSites), gatePins, waters, arenaVertices(k, arena), { ring: ring0, bandCm: band });", PINS, 'LINE 3: the water splice run on a laid line'),
  # LINE 4
  'D1': (S + 'rungs.ts', "booleans('union', [ccw(line)], [], 'nonzero', { by: 'exact' });", "booleans('union', [ccw(line)], [], 'nonzero');", PINS, 'LINE 4: the union without the exact engine'),
  'D2': (S + 'rungs.ts', "return { ok: true, value: thinned(placed, pins), warnings: [] };", "return { ok: true, value: placed, warnings: [] };", PINS, 'LINE 4: the merge before the test left out'),
  'D3': (S + 'trace.ts', "after the union-simplify rung on the smoothed boundary (${why})", "after the re-offset and union-simplify rungs (${why})", PINS, 'LINE 4: the refusal\'s text as it was'),
  'D4': (S + 'rungs.ts', "const isPin = (p: XY): boolean => pins.some((r) => r.x === p.x && r.y === p.y);", "const isPin = (p: XY): boolean => p.x !== p.x;", PINS, 'LINE 4: a gate or bank point merged away like any other'),
  # LINE 5
  'E1': (S + 'trace.ts', "    if (!un.ok && !(un.code === 'E_DEGENERATE' && (un.detail === 'empty' || un.detail === 'fixed'))) return err(un.code, un.detail);\n", "", PINS, 'LINE 5: any refusal of the union read as `empty`'),
  'E2': (S + 'strips.ts', "if (!b.ok) return b.code === 'E_DEGENERATE' && b.detail === 'empty' ? collapsed : err(b.code, b.detail);", "if (!b.ok) return collapsed;", PINS, 'LINE 5: any refusal of the strips\' engine read as `collapsed`'),
  'E3': (S + 'trace.ts', "skipped: used === null, ...(simple.refused === null ? {} : { refused: simple.refused }) }, rungs },", "skipped: used === null }, rungs },", PINS, 'LINE 5: the simplify\'s refusal untold beside `skipped`'),
  'E4': (S + 'trace.ts', "...(why === null ? {} : { why }), ...(refused === null ? {} : { simplifyRefused: refused }) });", "...(why === null ? {} : { why }) });", PINS, 'LINE 5: the simplify\'s refusal untold beside the rung'),
  'E5': (S + 'strips.ts', "if (inW.inner.length === 0 || outW.outer.length === 0) return collapsed;", "if (inW.inner.length === 0 && outW.outer.length === 0) return collapsed;", PINS, 'LINE 5: one empty side let through'),
  'E6': (S + 'trace.ts', "why = un.detail === 'fixed' ? 'pin_lost' : 'empty';", "why = 'empty';", PINS, 'own: a lost pin read as `empty`'),
  'E7': (S + 'rungs.ts', "  if (!region.ok) return err(region.code, region.detail);", "  if (!region.ok) return { ok: false, code: 'E_DEGENERATE', detail: 'empty' };", PINS, 'LINE 5: unionOuter reads any refusal as `empty`'),
  'E8': (S + 'strips.ts', "  if (!inLines.ok) return err(inLines.code, inLines.detail);", "  if (!inLines.ok) return collapsed;", PINS, 'LINE 5: the inner line\'s refusal read as `collapsed`'),
  'E9': (S + 'strips.ts', "  if (!outLines.ok) return err(outLines.code, outLines.detail);", "  if (!outLines.ok) return collapsed;", PINS, 'LINE 5: the outer line\'s refusal read as `collapsed`'),
  # N-89, addendum (e)
  'F1': (S + 'strips.ts', "(inside(trace, ring[0]) ? inner : outer).push(ccw(openRing(ring)));", "(area2(openRing(ring)) < 0 ? inner : outer).push(ccw(openRing(ring)));", PINS, 'N-89: `lines` sorts its rings by winding'),
}

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    mirror = os.path.join(D, sys.argv[1])
    os.makedirs(os.path.join(D, 'mut'), exist_ok=True)
    env = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'], PLAT_FUZZ_SEED='20261225')
    for mid in sys.argv[2:]:
        rcf = os.path.join(D, 'mut', mid + '.rc')
        if os.path.exists(rcf):
            continue
        rel, old, new, tests, what = M[mid]
        f = os.path.join(mirror, rel)
        src = open(os.path.join(TREE, rel), encoding='utf8').read()
        n = src.count(old)
        out = {'id': mid, 'file': rel, 'what': what, 'applied': n == 1}
        if n != 1:
            out['error'] = 'the old text stands %d times' % n
            json.dump(out, open(os.path.join(D, 'mut', mid + '.json'), 'w'))
            open(rcf, 'w').write('NOAPPLY\n')
            continue
        open(f, 'w', encoding='utf8').write(src.replace(old, new))
        rep = os.path.join(D, 'mut', mid + '.vitest.json')
        log = open(os.path.join(D, 'mut', mid + '.log'), 'w')
        rc = subprocess.call(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', '--outputFile=' + rep] + tests, cwd=mirror, env=env, stdout=log, stderr=subprocess.STDOUT)
        log.close()
        shutil.copyfile(os.path.join(TREE, rel), f)
        out['restored'] = sha(f) == sha(os.path.join(TREE, rel))
        out['rc'] = rc
        try:
            r = json.load(open(rep))
            out['passed'] = r['numPassedTests']; out['failed'] = r['numFailedTests']
            red = []
            for t in r['testResults']:
                fa = [a['fullName'] for a in t['assertionResults'] if a['status'] == 'failed']
                red += [os.path.basename(t['name']) + ' > ' + x for x in fa]
                if t['status'] != 'passed' and not fa:
                    red.append(os.path.basename(t['name']) + ' > (the file itself) ' + str(t.get('message', ''))[:200])
            out['red'] = red
        except Exception as e:
            out['error'] = 'no report: %s' % e
        json.dump(out, open(os.path.join(D, 'mut', mid + '.json'), 'w'), indent=1)
        open(rcf, 'w').write('%d\n' % rc)

if __name__ == '__main__':
    main()
