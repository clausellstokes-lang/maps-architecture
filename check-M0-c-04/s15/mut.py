#!/usr/bin/env python3
"""mut.py <mirror plat dir> <out dir> <id,id,...>  (check/M0-c-04-close-s15, the checker's own mutants)

Each mutant: exact replacements in the MIRROR (never the tree), then the S15 pins in three steps with --bail=1 at one worker:
FAST, then TOWN, then MORE; the first red step kills it. Every touched file is put back from the tree and compared (sha256) after
each mutant. One verdict file a mutant (<out>/<id>.verdict: 'killed <step> | <first red test>' or 'SURVIVED' or 'ERROR ...'), so a
second call does only what is missing.
"""
import hashlib, json, os, shutil, subprocess, sys

TREE = '/home/user/maps-architecture/plat'
G = 'packages/layout/src/growth/'
B, M, W, C, P, PR, CA, BA = G + 'boundary.ts', G + 'mainRoads.ts', G + 'wallside.ts', G + 'clusters.ts', G + 'proposals.ts', G + 'prune.ts', G + 'capacity.ts', 'packages/layout/src/pipeline/base.ts'
S = 'packages/layout/test/growth/s5ab/'
FAST = [S + f + '.test.ts' for f in ('shares', 'wallside', 'clusters', 'given-lanes', 'top-up')]
TOWN = [S + 'towns-named.test.ts', S + 'towns-flat.test.ts', 'packages/layout/test/pipeline/base/table.test.ts']
MORE = [S + 'towns-river.test.ts', S + 'towns-relief-60.test.ts', 'packages/layout/test/districts/ribbon-towns.test.ts', S + 'ribbon.test.ts', S + 'field-anew.test.ts', S + 'boundary.test.ts']

ORDER_LINE = "const order = roadOrder([...new Set(sources.values())], state.outward.length, roadDraw.slice(1));"
B0_LINE = "let boundary: StageBoundary = { ...stageBoundary(field, k, site.land, asked), ribbon: true };"
ROWS_RETAKE = "boundary = { ...stageBoundary(source, k, site.land, asked), ribbon: true };"
CL_RETAKE = "if (lessCm2 > 0) boundary = { ...stageBoundary(source, k, site.land, { ...asked, lessCm2 }), ribbon: true };"
WITHCL = "    boundary = withClusters(boundary, along.lanes, clusters.clusters);\n  }"
LAY = "    (area.lanes ?? []).forEach(layGiven);\n"
CLOSED = "    // The queue closed (empty, or F-WORK): every street still growing ends where it stands.\n"
ADDIDX = "      for (const [a, b] of segments(points, false)) index.add({ a, b, kind: 'way', way: wayId, cls: 'lane', street: -1 - n, step: 0, ...(side === null ? {} : { origin: side }) });\n"

MUT = {
  # ---- LINE 1
  'M1a': [(B, "return w > 0 ? Math.sqrt(quot(1_000_000, w * 1_000_000, 'count', 'road weight')) : Infinity;", "return w > 0 ? quot(1_000_000, w * 1_000_000, 'count', 'road weight') : Infinity;")],
  'M1b': [(B, "const c = dist[u] + cost(u, e) * stretch[from[u]];", "const c = dist[u] + cost(u, e);"),
          (B, "    dist[v] = 0;\n    from[v] = i;\n    heap.push(v, 0);", "    dist[v] = (stretch[i] - 1) * 20000;\n    from[v] = i;\n    heap.push(v, dist[v]);")],
  'M1c': [(B, "Number(i >= old) - Number(j >= old) || numbers[j] - numbers[i] || i - j", "numbers[j] - numbers[i] || i - j")],
  'M1c2': [(M, ORDER_LINE, "const order = roadOrder([...new Set(sources.values())], 0, roadDraw.slice(1));")],
  'M1d': [(M, ORDER_LINE, "const lvM = [...new Set(sources.values())].sort((p, q) => p - q); const numsM: number[] = []; lvM.forEach((i, r) => { numsM[i] = roadDraw[1 + r]; }); const order = roadOrder(lvM, state.outward.length, numsM);")],
  'M1e': [(B, "  for (let last = n - 1; last > 0; last -= 1) {\n    let sum = 0;\n    for (const w of out) sum += w;\n", "  let sum = 0;\n  for (const w of out) sum += w;\n  for (let last = n - 1; last > 0; last -= 1) {\n")],
  'M1f': [(M, "const byRank = roadWeights(order.length, fall, askedCm2, ", "const byRank = roadWeights(order.length, fall, askedCm2 + landOf(state.field, enclosure), ")],
  'M1g': [(M, "const { boundary: b0, outside } = heldBoundary(state, k, walled, weight);", "const { boundary: b0, outside } = heldBoundary(state, k, walled, stream);")],
  'M1h': [(B, "if (!out.has(at)) out.set(at, road);", "out.set(at, road);")],
  # ---- LINE 2
  'M2a': [(B, "lattice.points[first.get(from[u]) as number]];", "lattice.points[roads[from[u]].nodes[0]]];")],
  'M2b': [(B, "(reachCm[1] - reachCm[0]) * Math.sqrt(weight)", "(reachCm[1] - reachCm[0]) * weight")],
  'M2c': [(M, "reaches[i] = suburbReach(byRank[rank], reach);", "reaches[i] = suburbReach(1, reach);")],
  'M2d': [(B, "if ((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) > reachesCm[from[u]] * reachesCm[from[u]]) dist[u] = Infinity;", "if (p !== q && dist[u] > reachesCm[from[u]]) dist[u] = Infinity;")],
  'M2e': [(B, "    if (enclosure[u] === 1) dist[u] = 0;\n    else if (reachesCm", "    if (enclosure[u] === 1) dist[u] = reachesCm === undefined ? 0 : Infinity;\n    else if (reachesCm")],
  'M2f': [(M, "import { CLUSTER_DRAWS,", "import { levelSet as levelSetM } from '../siting/levelset.js';\nimport { CLUSTER_DRAWS,"),
          (M, "  " + B0_LINE,
              "  const uncutM = ribbonField(state.field, enclosure, courses, stageA(site, k - 1), weights);\n"
              "  const stageBoundaryM = (src: any, kk: number, land: any, o: any): StageBoundary => {\n"
              "    const twin = { ...uncutM, T: uncutM.T.slice() };\n"
              "    for (let u = 0; u < twin.T.length; u += 1) if (src.T[u] === 0) twin.T[u] = 0;\n"
              "    const b = stageBoundary(twin, kk, land, o);\n"
              "    const cutT = src.T.slice();\n"
              "    for (let u = 0; u < cutT.length; u += 1) if (enclosure[u] === 1) cutT[u] = 0;\n"
              "    const cf = { lattice: src.lattice, T: cutT, road: src.road, a: src.a };\n"
              "    return { ...b, source: src, field: cf, set: levelSetM(cf, b.threshold.t, { spanReachCm: asked.spanReachCm }) };\n"
              "  };\n"
              "  let boundary: StageBoundary = { ...stageBoundaryM(field, k, site.land, asked), ribbon: true };"),
          (M, ROWS_RETAKE, "boundary = { ...stageBoundaryM(source, k, site.land, asked), ribbon: true };"),
          (M, CL_RETAKE, "if (lessCm2 > 0) boundary = { ...stageBoundaryM(source, k, site.land, { ...asked, lessCm2 }), ribbon: true };")],
  # ---- LINE 3
  'M3a': [(W, "const a = onWall.near(line[0]).s;", "const a = onWall.near(onFace.at(s(begin)).p).s;")],
  'M3b': [(M, ROWS_RETAKE, "boundary = { ...stageBoundary(source, k, site.land, { ...asked, lessCm2: -held.length * lattice.cellAreaCm2 }), ribbon: true };"),
          (M, CL_RETAKE, "if (lessCm2 > 0) boundary = { ...stageBoundary(source, k, site.land, { ...asked, lessCm2: lessCm2 - held.length * lattice.cellAreaCm2 }), ribbon: true };")],
  'M3c': [(M, "[0] * 50 + 10;", "[0] * 50 + 350;")],
  'M3d': [(P, LAY, ""), (P, CLOSED, LAY + CLOSED)],
  'M3e': [(P, ADDIDX, ADDIDX + "      { const mM = points[points.length >> 1]; const eM = points[points.length - 1]; make({ at: mM, way: wayId }, dmath.atan2(eM.y - points[0].y, eM.x - points[0].x) + PI * 0.5, 'lane', area.maxSegments, 0); }\n")],
  'M3f': [(W, "if (!(uRow < chance)) return;", "if (!(uRow < even(cells.chance, uDepth))) return;")],
  'M3g': [(W, "  const laid: Laid[] = [];\n", "  const laid: Laid[] = [];\n  let curM = 1;\n"),
          (W, "const [uRow, uSide, uDepth] = draw.slice(1 + 3 * stretch, 4 + 3 * stretch);", "const [uRow, uSide, uDepth] = draw.slice(curM, curM + 3);\n    curM += uRow < chance ? 3 : 1;")],
  'M3h': [(W, "held -= laid[stand - 1].row.landCm2;", "held -= laid[laid.length - stand].row.landCm2;"),
          (W, "const kept = laid.slice(0, stand);", "const kept = laid.slice(laid.length - stand);"),
          (W, "dropped: i < stand ? null : 'share'", "dropped: i >= laid.length - stand ? null : 'share'")],
  'M3i': [(M, "outline: boundary.set.outline, askedCm2, ways, courses, cells: { chance:", "outline: boundary.set.outline, askedCm2: askedCm2 + landOf(state.field, enclosure), ways, courses, cells: { chance:")],
  'M3j': [(W, "(begin < GATE_CM || taken(s(begin)))", "taken(s(begin))")],
  'M3k': [(W, "if (end - begin < LEAST_CM) return;", "if (asked < LEAST_CM) return;")],
  'M3l': [(W, "if (onWay(g.line, onFace.at(g.s + dir * ALONG_CM).p).cm <= BESIDE_CM) {", "if (onWay(g.line, onFace.at(g.s + dir * ALONG_CM).p).cm <= -1) {")],
  # ---- LINE 4
  'M4a': [(C, "const right = sidePlan(uRight, uCutRight, uThenRight,", "const right = sidePlan(uLeft, uCutLeft, uThenLeft,")],
  'M4b': [(C, "const then = v < below ? DEPTH_CM[0] + v : first + STEP_DEPTH_CM + (v - below);", "const then = v < 0 ? 0 : even(DEPTH_CM, uThen);")],
  'M4c': [(C, "const cut = 0.25 + 0.5 * uCut;", "const cut = 0.5 + 0 * uCut;")],
  'M4d': [(C, "const shorter = { from: uFrom * (1 - part), part };", "const shorter = { from: 0 * uFrom, part };")],
  'M4e': [(C, "kneeDeg: (2 * uKneeTurn - 1) * KNEE_DEG, bendDeg: (2 * uBend - 1) * BEND_DEG", "kneeDeg: 0 * uKneeTurn * KNEE_DEG, bendDeg: 0 * uBend * BEND_DEG")],
  'M4f': [(M, "if (lessCm2 > 0) boundary = {", "if (lessCm2 < 0) boundary = {")],
  'M4g': [(C, "const u = draw.slice(2 + SIDES + ROW_NUMBERS * row, 2 + SIDES + ROW_NUMBERS * (row + 1));", "const u = draw.slice(2 + SIDES + ROW_NUMBERS * list.length, 2 + SIDES + ROW_NUMBERS * (list.length + 1));")],
  'M4h': [(C, "let begin = flank === 0 ? 0 : flank + plan.gapCm;", "let begin = flank === 0 ? 0 : plan.gapCm;")],
  'M4i': [(P, "for (const q of land.flat()) {", "for (const q of outer) {")],
  'M4j': [(M, WITHCL,
              "    boundary = withClusters(boundary, along.lanes, clusters.clusters);\n"
              "    for (const c of clusters.clusters) for (const l of c.lanes) {\n"
              "      const strip: any[] = [];\n"
              "      for (let i = 1; i < l.line.length; i += 1) {\n"
              "        const [a, b] = [l.line[i - 1], l.line[i]];\n"
              "        const len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));\n"
              "        const n = { x: (-(b.y - a.y) / len) * 300, y: ((b.x - a.x) / len) * 300 };\n"
              "        strip.push([{ x: a.x - n.x, y: a.y - n.y }, { x: b.x - n.x, y: b.y - n.y }, { x: b.x + n.x, y: b.y + n.y }, { x: a.x + n.x, y: a.y + n.y }].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })));\n"
              "      }\n"
              "      const uM = kernel.geom.booleans('union', [[...boundary.set.outline]], [[...c.ring], ...strip] as any, 'nonzero');\n"
              "      if (uM.ok && uM.value.length >= 1) {\n"
              "        const ar = (r: any): number => { let s = 0; for (let i = 0; i < r.length; i += 1) { const q = r[(i + 1) % r.length]; s += r[i].x * q.y - q.x * r[i].y; } return Math.abs(s); };\n"
              "        const big = [...uM.value].sort((p, q) => ar(q) - ar(p))[0];\n"
              "        boundary = { ...boundary, set: { ...boundary.set, outline: big }, loose: (boundary.loose ?? []).filter((r) => r !== c.ring) };\n"
              "      }\n"
              "    }\n  }")],
  'M4k1': [(C, "if (next === undefined || next.line !== line || next.left !== left) return pieces;", "if (pieces.length >= 0) return pieces;")],
  'M4l': [(C, "const out = numbers.map((u) => 1.5 * Math.max(0, u - BARE_SIDES));", "const out = numbers.map((u) => 1 + 0 * u * BARE_SIDES);")],
  'M4m': [(PR, "[boundary.set.outline, ...(boundary.loose ?? [])]", "[boundary.set.outline]")],
  'M4n': [(CA, " * HA_CM2 - (state.stages[k - 1]?.boundary?.looseCm2 ?? 0);", " * HA_CM2;")],
  'M4o': [(BA, "    ...(o.loose === undefined ? {} : { loose: o.loose }),\n", "")],
  'M4p': [(CA, ", ...(b.looseCm2 === undefined ? {} : { lessCm2: b.looseCm2 }) });", " });")],
  # ---- the three rules never tried in a run (the addendum, (5))
  'M5a1': [(C, "    if (given.some((g) => nearer(bare, false, g.line, false, FROM_ROAD_CM))) return false;\n", "")],
  'M5a2': [(C, "    if (given.some((g) => regionNearer(ring, g.line, false, FROM_ROAD_CM))) return 'at a lane';\n", "")],
  'M5b': [(C, "    if (lanes.some((line) => onWay(road.line, arcOf(line).at(CLEAR_AT_CM)).cm < CLEAR_BY_CM)) return 'the lane beside its road';\n", "")],
  'M5c': [(C, " || c.lanes.some((l) => nearer(l.line, false, points, false, TOUCH_CM + 1))", "")],
}

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def check_all():
    """Every replacement applies exactly once to the tree's text (nothing written)."""
    bad = 0
    for mid, reps in MUT.items():
        texts = {}
        for f, a, b in reps:
            s = texts.get(f) or open(os.path.join(TREE, f)).read()
            if s.count(a) != 1:
                print('BAD', mid, f, s.count(a), a[:70].replace('\n', ' '))
                bad += 1
                continue
            texts[f] = s.replace(a, b)
    print(len(MUT), 'mutants;', bad, 'bad')
    return bad

def run(mirror, files, log):
    env = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'])
    rep = log[:-4] + '.json'
    if os.path.exists(rep):
        os.remove(rep)
    with open(log, 'w') as fh:
        rc = subprocess.call(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--bail=1', '--reporter=default', '--reporter=json', '--outputFile=' + rep, *files], cwd=mirror, env=env, stdout=fh, stderr=subprocess.STDOUT)
    first = ''
    try:
        r = json.load(open(rep))
        for t in r['testResults']:
            for a in t['assertionResults']:
                if a['status'] == 'failed' and not first:
                    first = os.path.basename(t['name']) + ' > ' + a['fullName'][:160] + ' :: ' + ' '.join((a.get('failureMessages') or [''])[0].split())[:200]
            if t['status'] == 'failed' and not first:
                first = os.path.basename(t['name']) + ' (the file) ' + ' '.join(str(t.get('message', '')).split())[:200]
    except Exception as e:  # no report: the run itself broke
        first = first or 'no report: ' + str(e)[:80]
    return rc, first

def main():
    if sys.argv[1] == 'check':
        sys.exit(1 if check_all() else 0)
    mirror, out, ids = sys.argv[1].rstrip('/'), sys.argv[2], sys.argv[3].split(',')
    os.makedirs(out, exist_ok=True)
    for mid in ids:
        vf = os.path.join(out, mid + '.verdict')
        if os.path.exists(vf):
            continue
        files = sorted({f for f, _, _ in MUT[mid]})
        try:
            for f in files:
                shutil.copyfile(os.path.join(TREE, f), os.path.join(mirror, f))
            for f, a, b in MUT[mid]:
                p = os.path.join(mirror, f)
                s = open(p).read()
                assert s.count(a) == 1, (mid, f, s.count(a))
                open(p, 'w').write(s.replace(a, b))
            verdict = 'SURVIVED'
            for step, tests in (('FAST', FAST), ('TOWN', TOWN), ('MORE', MORE)):
                rc, first = run(mirror, tests, os.path.join(out, f'{mid}.{step}.log'))
                open(os.path.join(out, f'{mid}.{step}.rc'), 'w').write(str(rc) + '\n')
                if rc != 0:
                    verdict = f'killed {step} | {first}'
                    break
        except Exception as e:
            verdict = 'ERROR ' + repr(e)[:300]
        finally:
            for f in files:
                shutil.copyfile(os.path.join(TREE, f), os.path.join(mirror, f))
            same = all(sha(os.path.join(TREE, f)) == sha(os.path.join(mirror, f)) for f in files)
        open(vf, 'w').write(verdict + ('' if same else ' | MIRROR NOT RESTORED') + '\n')
        print(mid, verdict, flush=True)

main()
