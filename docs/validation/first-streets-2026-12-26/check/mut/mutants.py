#!/usr/bin/env python3
"""mutants.py check | run: the closing checker's targeted mutants of M0-c-03 S8 (lane check/M0-c-03-close-s8).
Each mutant: a text replacement in ONE source file of a mutant mirror (m0..m2, copies of tree/plat), the pin files run at one worker,
the mirror's three source files restored from tree/plat before and after. Resumable: a mutant with <id>.rc is passed over.
Stage 1: meet.test.ts + graph.test.ts. Stage 2: commit.test.ts + outward.test.ts. Stage 3: the whole backbone folder at 10 runs.
killed = a failed test (by full name) that the unmutated mirror does not have at that stage, or the file itself red, or a hang (rc 124)."""
import json, os, shutil, subprocess, sys, threading

D = '/home/user/maps-scratch/waves/check-M0-c-03'
M = D + '/mut'
TREE = D + '/tree/plat'
SRC = 'packages/layout/src/backbone/'
FILES = ['graph.ts', 'commit.ts', 'stage.ts']
T = 'packages/layout/test/backbone/'
STAGES = [
    ('s1', [T + 'meet.test.ts', T + 'graph.test.ts'], '100', 900),
    ('s2', [T + 'commit.test.ts', T + 'outward.test.ts'], '100', 1200),
    ('s3', [T.rstrip('/')], '10', 2400),
]
ENV = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'], PLAT_FUZZ_SEED='20261226')

JOIN = 'arterialGraph(joinMeetings(folded.routes), mergeCm, avoid)'
PLAIN = 'arterialGraph(folded.routes, mergeCm, avoid)'
READS = "withoutCrossings(left, clear, [], ends) ?? withoutCrossings(left, clear) ?? withoutCrossings(left, clear, [], ends, free) ?? withoutCrossings(left, clear, [], undefined, free)"

# id, line, file, old, new, count (occurrences of old that are replaced; all of them), what
MUTANTS = [
    # LINE 1 — joinMeetings
    ('M101', 1, 'commit.ts', JOIN, PLAIN, 2, 'the routes not joined'),
    ('M102', 1, 'commit.ts', '  let g = ' + JOIN, '  let g = ' + PLAIN, 1, 'the join before the second call of arterialGraph alone'),
    ('M103', 1, 'commit.ts', '    g = ' + JOIN, '    g = ' + PLAIN, 1, 'the join before the first call alone'),
    ('M104', 1, 'graph.ts', '        .filter((e) => e.d2 <= TOUCH2)', '        .filter(() => false)', 1, 'crossings alone read, no ends or pins'),
    ('M105', 1, 'graph.ts', ['segD2(a.at, b.at, c.at, d.at) > TOUCH2) continue;', '        .filter((e) => e.d2 <= TOUCH2)'], ['segD2(a.at, b.at, c.at, d.at) > 625) continue;', '        .filter((e) => e.d2 <= 625)'], 1, 'the reach at 25 cm'),
    ('M106', 1, 'graph.ts', ['if (boxesApart(a.at, b.at, c.at, d.at) || isSpan(p, i)', 'segD2(a.at, b.at, c.at, d.at) > TOUCH2) continue;', '        .filter((e) => e.d2 <= TOUCH2)'], ['if (isSpan(p, i)', 'segD2(a.at, b.at, c.at, d.at) > 729) continue;', '        .filter((e) => e.d2 <= 729)'], 1, 'the reach at 27 cm (boxes, segments and ends together)'),
    ('M107', 1, 'graph.ts', 'if (Math.min(a, b) > TOUCH2) {', 'if (Math.min(a, b) > 625) {', 1, "an end gives its place within 25 cm only"),
    ('M108', 1, 'graph.ts', 'if (Math.min(a, b) > TOUCH2) {', 'if (Math.min(a, b) > 729) {', 1, "an end gives its place within 27 cm"),
    ('M109', 1, 'graph.ts', '(x.held === true && p.pin === undefined))', '(x.held === true))', 1, 'a held point that never gives way'),
    ('M110', 1, 'graph.ts', '(x.pin !== undefined || (x.held === true && p.pin === undefined))', '(x.held === true && p.pin === undefined)', 1, 'a pin that gives way'),
    ('M111', 1, 'graph.ts', "return { at: p.at, ...(p.pin === undefined ? {} : { pin: p.pin }), ", "return { at: p.at, ", 1, 'the pin not copied'),
    ('M112', 1, 'graph.ts', "return { at: p.at, ...(p.pin === undefined", "return { at: p.at, ...(p.held === true ? { held: true } : {}), ...(p.pin === undefined", 1, 'the hold copied with the point (own)'),
    ('M113', 1, 'graph.ts', ' || isSpan(p, i) || isSpan(q, j) || ', ' || ', 1, "a deck's span read"),
    ('M114', 1, 'graph.ts', 'spans: r.spans.map((s) => (s.at > i ? { ...s, at: s.at + 1 } : s)) });', 'spans: r.spans });', 1, "the spans' places not moved"),
    ('M115', 1, 'graph.ts', '        .filter((e) => e.d2 <= TOUCH2)', '        .filter((e) => e.d2 <= TOUCH2 && !isEnd(a, [c, d]) && !isEnd(b, [c, d]))', 1, 'two segments with a shared end passed over'),
    ('M116', 1, 'graph.ts', 'm !== null; m = meetingOf(out, i, j, gone)) {', 'm !== null; m = null) {', 1, 'one meeting a pair (a reading)'),
    ('M117', 1, 'graph.ts', '          again = true;', '          again = false;', 1, 'the pairs read once'),
    ('M118', 1, 'graph.ts', 'routes: routes.map((r) => (holds(r, was) ? {', 'routes: routes.map((r, m) => (m === k ? {', 1, 'a point that gives way in one route alone'),
    ('M119', 1, 'graph.ts', 'if (gone.has(pointKey(p.at)) || holds(routes[k], p.at)) return null;', 'if (holds(routes[k], p.at)) return null;', 1, 'a place that gave way laid again'),
    ('M120', 1, 'graph.ts', 'const was = (a <= b ? u : v).at;', 'const was = (a <= TOUCH2 ? u : v).at;', 1, 'the first end of the segment replaced, not the nearer'),
    ('M121', 1, 'graph.ts', 'if (gone.has(pointKey(p.at)) || holds(routes[k], p.at)) return null;', 'if (gone.has(pointKey(p.at))) return null;', 1, 'a place laid twice (the route that takes the point holds it already)'),
    ('M122', 1, 'graph.ts', 'holds(r, was) && (holds(r, p.at) || r.points.some(stays))', 'holds(r, was) && r.points.some(stays)', 1, 'a place laid twice (another route that holds the end holds the point too)'),
    ('M123', 1, 'graph.ts', '{ x: Math.round(a.at.x + x.t * (b.at.x - a.at.x)), y: Math.round(a.at.y + x.t * (b.at.y - a.at.y)) }', '{ x: Math.floor(a.at.x + x.t * (b.at.x - a.at.x)), y: Math.floor(a.at.y + x.t * (b.at.y - a.at.y)) }', 1, 'the crossing rounded down'),
    ('M124', 1, 'graph.ts', '      for (const e of ends) {', '      for (const e of ends.slice(0, 1)) {', 1, 'the next end not tried where the nearest may not be laid (own)'),
    ('M125', 1, 'graph.ts', '.sort((e, f) => e.d2 - f.d2 || lowerLeft(e.x.at, f.x.at));', '.sort((e, f) => lowerLeft(e.x.at, f.x.at));', 1, 'the ends not taken nearest first (own)'),
    ('M126', 1, 'graph.ts', 'const both = one.gone !== null && holds(q, one.gone) ? one : withPoint(one.routes, h, j, at, gone);', 'const both = withPoint(one.routes, h, j, at, gone);', 1, 'a rounded crossing that took the place of a shared end laid a second time (own)'),
    # LINE 2 — laidCourse, coursesMeet
    ('M201', 2, 'graph.ts', "d2(course[kept[kept.length - 1]], p) < MIN2) {", "d2(course[kept[kept.length - 1]], p) <= TOUCH2) {", 1, 'step 1 at 26 cm'),
    ('M202', 2, 'graph.ts', "nearestOf(onto, p, 2 * TOUCH2) ?? (i === course.length - 1 ? null : nearestOf(laid.map((o) => o.at), p, TOUCH2));", "nearestOf(onto, p, 2 * TOUCH2);", 1, 'no point laid on a vertex of its own course'),
    ('M203', 2, 'graph.ts', "?? (i === course.length - 1 ? null : nearestOf(laid.map((o) => o.at), p, TOUCH2));", "?? nearestOf(laid.map((o) => o.at), p, TOUCH2);", 1, 'the last point laid like any other'),
    ('M204', 2, 'graph.ts', "(best === null || (d2(v, p) - d2(best, p) || lowerLeft(v, best)) < 0)) best = v;", "best === null) best = v;", 1, 'the first vertex within reach, not the nearest'),
    ('M205', 2, 'graph.ts', "(d2(v, p) - d2(best, p) || lowerLeft(v, best)) < 0", "(d2(v, p) - d2(best, p) || lowerLeft(best, v)) < 0", 1, 'of two as near the upper'),
    ('M206', 2, 'graph.ts', "nearestOf(onto, p, 2 * TOUCH2)", "nearestOf(onto, p, TOUCH2)", 1, 'the reach between two chains of one way at 26 cm'),
    ('M207', 2, 'graph.ts', "  if (!street) return meet(laidCourse(p), laidCourse(q));\n", "", 1, 'the one-way reading asked of every two chains'),
    ('M208', 2, 'graph.ts', "return ([[p, q], [q, p]] as const).some(", "return ([[p, q]] as const).some(", 1, 'one order of the two alone (p first)'),
    ('M209', 2, 'graph.ts', "return ([[p, q], [q, p]] as const).some(", "return ([[q, p]] as const).some(", 1, 'one order of the two alone (q first)'),
    ('M210', 2, 'graph.ts', "return on.filter((v) => was.some((o) => samePoint(o.at, v.at))).length > ends.length || meet(was, on);", "return meet(was, on);", 1, 'the vertices the later lies on not counted'),
    # LINE 3 — withoutCrossings' free, withoutSpurs' four readings
    ('M301', 3, 'graph.ts', "if (stay.length < loop.length && loop.some(isKept) && through.every(", "if (false && stay.length < loop.length && loop.some(isKept) && through.every(", 1, 'the loop taken whole or not at all (no run through the points that stay)'),
    ('M302', 3, 'graph.ts', "const stay = loop.filter((p) => isKept(p) || !free(p));", "const stay = loop.filter((p) => isKept(p));", 1, '`free` not asked of the loop\'s points'),
    ('M303', 3, 'commit.ts', "const free = (p: RoutePoint): boolean => !others.has(pointKey(p.at));", "const free = (_p: RoutePoint): boolean => true;", 1, '`free` always yes at the spur cut'),
    ('M304', 3, 'commit.ts', "const free = (p: RoutePoint): boolean => !others.has(pointKey(p.at));", "const free = (_p: RoutePoint): boolean => false;", 1, '`free` always no at the spur cut'),
    ('M305', 3, 'graph.ts', "    [j + 1, j - 1],\n", "", 1, 'only the point before'),
    ('M306', 3, 'graph.ts', "    [j - 1, j + 1],\n", "", 1, 'only the point after'),
    ('M307', 3, 'graph.ts', "if (b < 1 || b + 1 >= points.length || isKept(points[b]) || !free(points[b])) continue;", "if (b < 0 || b >= points.length || isKept(points[b]) || !free(points[b])) continue;", 1, 'an end that may go'),
    ('M308', 3, 'commit.ts', READS, "withoutCrossings(left, clear, [], ends, free) ?? withoutCrossings(left, clear, [], undefined, free) ?? withoutCrossings(left, clear, [], ends) ?? withoutCrossings(left, clear)", 1, 'the two readings with `free` before the two without it'),
    ('M309', 3, 'graph.ts', " && through.every((p, m) => m === 0 || clear(through[m - 1], p))) {", ") {", 1, 'the joins round a held point not asked for `clear`'),
    ('M310', 3, 'graph.ts', ".d2 <= TOUCH2 && clear(points[b - 1], points[b + 1])) return b;", ".d2 <= TOUCH2) return b;", 1, 'the join past a neighbour that goes not asked for `clear`'),
    ('M311', 3, 'graph.ts', "b + 1 >= points.length || isKept(points[b]) || !free(points[b])) continue;", "b + 1 >= points.length || !free(points[b])) continue;", 1, 'a pinned or held neighbour may go (own)'),
    ('M312', 3, 'commit.ts', " ?? withoutCrossings(left, clear, [], undefined, free);", ";", 1, 'the fourth reading left out (own)'),
    # LINE 4 — rimByGround
    ('M401', 4, 'stage.ts', "(way[u] <= ROUND_WAY * Math.sqrt(d2(points[from], points[u])) ? 2 : 0)", "2", 1, 'the way round not asked'),
    ('M402', 4, 'stage.ts', "? 2 : 0) + (dry(u) ? 1 : 0);", "? 1 : 0) + (dry(u) ? 2 : 0);", 1, 'the dry question before the way round'),
    ('M403', 4, 'stage.ts', "weights[e] = length[e];", "weights[e] = 1;", 1, 'the way counted in edges'),
    ('M404', 4, 'stage.ts', "g.weights[e] < Infinity && rg.deckOf[e] === -1) weights[e] = length[e];", "g.weights[e] < Infinity) weights[e] = length[e];", 1, 'decks open to the measure'),
    ('M405', 4, 'stage.ts', "const ROUND_WAY = 2;", "const ROUND_WAY = 8;", 1, 'the factor at 8'),
    ('M406', 4, 'stage.ts', "const ROUND_WAY = 2;", "const ROUND_WAY = 1.2;", 1, 'the factor at 1.2'),
    ('M407', 4, 'stage.ts', "d2(points[u], points[end]) >= d2(points[best], points[end])))) continue;", "d2(points[u], points[end]) > d2(points[best], points[end])))) continue;", 1, 'of two as near to the end the higher index (own)'),
    # LINE 5 — toEdge
    ('M501', 5, 'stage.ts', "i < nodes.length && i <= cut + BESIDE_NODES; i += 1)", "i < nodes.length && i <= cut - 1; i += 1)", 1, 'the cut that does not move'),
    ('M502', 5, 'stage.ts', "i < nodes.length && i <= cut + BESIDE_NODES; i += 1)", "i < nodes.length && i <= cut + 1; i += 1)", 1, 'the cut that moves by one node at most'),
    ('M503', 5, 'stage.ts', "i < nodes.length && i <= cut + BESIDE_NODES; i += 1)", "i < nodes.length; i += 1)", 1, 'the cut that has no bound'),
    ('M504', 5, 'stage.ts', "  return nodes.slice(0, cut + 1);\n}", "  return [...nodes];\n}", 1, 'the whole course kept where no node is dry'),
    ('M505', 5, 'stage.ts', "if ((i === cut || beside(nodes[i])) && dry(i)) return", "if (dry(i)) return", 1, 'nodes far from the frame read too'),
    ('M506', 5, 'stage.ts', "return ends.length === 0 || ends.some((e) =>", "return ends.length === 0 || ends.slice(-1).some((e) =>", 1, 'the dry question asked of the foot alone'),
    ('M507', 5, 'stage.ts', "const cut = Math.max(at, keep - 1);", "const cut = at;", 1, 'the first `keep` nodes cut'),
    ('M508', 5, 'stage.ts', "i < nodes.length && i <= cut + BESIDE_NODES; i += 1)", "i < nodes.length && i < cut + BESIDE_NODES; i += 1)", 1, 'the eighth node on not taken (own)'),
    ('M509', 5, 'stage.ts', "i < nodes.length && i <= cut + BESIDE_NODES; i += 1)", "i < nodes.length && i <= cut + BESIDE_NODES + 1; i += 1)", 1, 'the ninth node on taken (own)'),
    ('M510', 5, 'stage.ts', "return ends.length === 0 || ends.some((e) =>", "return ends.some((e) =>", 1, 'a node on the frame not dry (own)'),
]


def mutate(text, old, new, count, mid):
    olds, news = (old, new) if isinstance(old, list) else ([old], [new])
    for o, n in zip(olds, news):
        if text.count(o) != count:
            raise SystemExit(f'{mid}: {text.count(o)} occurrences, not {count}, of: {o[:90]}')
        text = text.replace(o, n)
    return text


def check():
    for mid, _line, f, old, new, count, _what in MUTANTS:
        src = open(f'{TREE}/{SRC}{f}').read()
        out = mutate(src, old, new, count, mid)
        assert out != src, mid
    ids = [m[0] for m in MUTANTS]
    assert len(set(ids)) == len(ids)
    print('mutants ok:', len(MUTANTS), {l: sum(1 for m in MUTANTS if m[1] == l) for l in (1, 2, 3, 4, 5)})


def restore(mirror):
    for f in FILES:
        shutil.copyfile(f'{TREE}/{SRC}{f}', f'{mirror}/{SRC}{f}')


def vitest(mirror, files, runs, limit, out):
    env = dict(ENV, PLAT_FUZZ_RUNS=runs)
    cmd = ['timeout', str(limit), 'corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', f'--outputFile={out}.json', *files]
    if os.path.exists(out + '.json'):
        os.remove(out + '.json')
    with open(out + '.log', 'w') as log:
        rc = subprocess.call(cmd, cwd=mirror, env=env, stdout=log, stderr=subprocess.STDOUT)
    return rc


def reds(out):
    """The failed tests of a JSON report by full name; None where there is no report."""
    try:
        r = json.load(open(out + '.json'))
    except Exception:
        return None
    s = set()
    for t in r['testResults']:
        name = t['name'].split('/packages/layout/')[-1]
        fa = [a for a in t['assertionResults'] if a['status'] == 'failed']
        s.update(name + ' > ' + a['fullName'] for a in fa)
        if t['status'] != 'passed' and not fa:
            s.add(name + ' > (the file itself)')
    return s


def baseline():
    """The unmutated mirror's reds at each stage, once (in m0)."""
    for stage, files, runs, limit in STAGES:
        out = f'{M}/base-{stage}'
        if os.path.exists(out + '.rc'):
            continue
        restore(M + '/m0')
        rc = vitest(M + '/m0', files, runs, limit, out)
        open(out + '.rc', 'w').write(f'{rc}\n')
    return {stage: reds(f'{M}/base-{stage}') for stage, *_ in STAGES}


def run_one(m, mirror, base):
    mid, line, f, old, new, count, what = m
    restore(mirror)
    path = f'{mirror}/{SRC}{f}'
    src = open(path).read()  # read BEFORE the file is opened for writing (re-entry 1: the one-line form truncated it first, and mutate's SystemExit died silently in the thread)
    text = mutate(src, old, new, count, mid)
    assert text != src, mid
    open(path, 'w').write(text)
    row = {'id': mid, 'line': line, 'file': f, 'what': what, 'killed': False, 'stage': None, 'by': [], 'rc': []}
    try:
        for stage, files, runs, limit in STAGES:
            out = f'{M}/{mid}-{stage}'
            rc = vitest(mirror, files, runs, limit, out)
            row['rc'].append(rc)
            got = reds(out)
            if rc == 124:
                row.update(killed=True, stage=stage, by=['(the run hung: no end within %d s)' % limit])
                break
            if got is None:
                row.update(killed=True, stage=stage, by=['(no report: the run broke; see the log)'])
                break
            new_reds = sorted(got - (base[stage] or set()))
            if new_reds:
                row.update(killed=True, stage=stage, by=new_reds[:6], n=len(new_reds))
                break
    finally:
        restore(mirror)
    json.dump(row, open(f'{M}/{mid}.json', 'w'))
    open(f'{M}/{mid}.rc', 'w').write('0\n' if row['killed'] else '1\n')


def budget():
    try:
        return max(1, min(3, int(subprocess.check_output(['python3', '/home/user/maps-architecture/tools/test_budget.py', '--mutants']).split()[0])))
    except Exception:
        return 1


def run():
    check()
    base = baseline()
    for stage, *_ in STAGES:
        if base[stage] is None:
            raise SystemExit(f'no baseline report for {stage}')
    todo = [m for m in MUTANTS if not os.path.exists(f'{M}/{m[0]}.rc')]
    while todo:
        n = budget()
        batch, todo = todo[:n], todo[n:]
        ts = [threading.Thread(target=run_one, args=(m, f'{M}/m{i}', base)) for i, m in enumerate(batch)]
        [t.start() for t in ts]
        [t.join() for t in ts]
    for i in range(3):
        restore(f'{M}/m{i}')
    with open(f'{M}/results.tsv', 'w') as o:
        o.write('id\tline\tfile\twhat\tkilled\tstage\tby\n')
        for m in MUTANTS:
            r = json.load(open(f'{M}/{m[0]}.json'))
            o.write('\t'.join([r['id'], str(r['line']), r['file'], r['what'], 'killed' if r['killed'] else 'LIVES', str(r['stage']), ' | '.join(r['by'])[:400]]) + '\n')
    lives = [m[0] for m in MUTANTS if not json.load(open(f'{M}/{m[0]}.json'))['killed']]
    print('mutants', len(MUTANTS), 'killed', len(MUTANTS) - len(lives), 'live', lives)
    return 1 if lives else 0


if __name__ == '__main__':
    sys.exit(check() if sys.argv[1] == 'check' else run())
