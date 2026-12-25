#!/usr/bin/env python3
"""The closing check's mutants of M0-c-03 S6 (lane check/M0-c-03-close-s6): its own table, written from the six lines of the
brief and the code as landed, before the author's notes were read.

  mutants.py list                       the table
  mutants.py check                      every edit applies exactly once to the clean tree mirror (no test run)
  mutants.py run <mirror> <id> ...      runs the named mutants one after another in <mirror> (m1, m2, m3), each: apply,
                                        vitest at one worker under an outer limit, restore; leaves out/<id>.log, .json, .rc
A mutant with an .rc is never run again. rc 0 = SURVIVED, 1 = killed by a red test, 137/124 = killed by the outer limit
(the mutant that does not end), anything else is looked at.
"""
import json, os, shutil, signal, subprocess, sys, time

S = '/home/user/maps-scratch/waves/check-M0-c-03/s6'
OUT = S + '/mut/out'
G = 'packages/layout/src/backbone/graph.ts'
C = 'packages/layout/src/backbone/commit.ts'
ST = 'packages/layout/src/backbone/stage.ts'
T = 'packages/layout/test/'
GT, CT, STT, FT, BT = T + 'backbone/graph.test.ts', T + 'backbone/commit.test.ts', T + 'backbone/stage.test.ts', T + 'backbone/frame.test.ts', T + 'enceinte/bend.test.ts'
ALL3 = [GT, CT, STT]
L1 = [STT, FT, BT]

EXACT = "\nfunction exactCross(c: readonly LatticePoint[]): boolean {\n  for (let j = 2; j + 1 < c.length; j += 1) for (let i = 0; i + 1 < j; i += 1) if (segmentsMeet(c[i], c[i + 1], c[j], c[j + 1])) return true;\n  return false;\n}\n"

# id, line, what it does, [(file, old, new)], tests, outer limit (s)
M = [
 ('CTRL', '-', 'no edit (the control: green)', [], ALL3 + [FT, BT], 600),
 # LINE 1
 ('L1a', 'LINE 1', 'the filter back: runS4 hands commitRoutes the main gates alone', [(ST, "    gates: input.commit.gates,\n", "    gates: input.commit.gates.filter((g) => g.kind === 'main'),\n")], L1, 600),
 ('L1b', 'LINE 1', 'the other gates put before the main ones', [(ST, "    gates: input.commit.gates,\n", "    gates: [...input.commit.gates.filter((g) => g.kind !== 'main'), ...input.commit.gates.filter((g) => g.kind === 'main')],\n")], L1, 600),
 ('L1c', 'LINE 1', 'the other gates in the reverse order', [(ST, "    gates: input.commit.gates,\n", "    gates: [...input.commit.gates.filter((g) => g.kind === 'main'), ...input.commit.gates.filter((g) => g.kind !== 'main').reverse()],\n")], L1, 600),
 ('L1d', 'LINE 1', 'commitRoutes drops a gate that no node carries', [(C, "  const gates = (opts.gates ?? []).map((gt): Gate => {", "  const gates = (opts.gates ?? []).filter((gt) => gateNode.has(gt.id)).map((gt): Gate => {")], L1, 600),
 ('L1e', 'LINE 1', 'commitRoutes gives such a gate a way', [(C, "    if (v === undefined) return gt;\n", "    if (v === undefined) return { ...gt, way: wayIds[0] ?? 'way:0' };\n")], L1, 600),
 # LINE 2
 ('L2a', 'LINE 2', 'cutLoops: the condition removed', [(G, "      if (out.slice(at + 1).some(isKept)) return null;\n", "")], ALL3, 600),
 ('L2b', 'LINE 2', 'cutLoops: the condition asks for pins only', [(G, "      if (out.slice(at + 1).some(isKept)) return null;\n", "      if (out.slice(at + 1).some((x) => x.pin !== undefined)) return null;\n")], ALL3, 600),
 ('L2c', 'LINE 2', 'cutLoops: the condition asks for held points only', [(G, "      if (out.slice(at + 1).some(isKept)) return null;\n", "      if (out.slice(at + 1).some((x) => x.held === true)) return null;\n")], ALL3, 600),
 ('L2d', 'LINE 2', 'the second visit carries nothing', [(G, "      if (out[at].pin === undefined && isKept(p)) out[at] = p;\n", "")], ALL3, 600),
 ('L2e', 'LINE 2', 'the second visit carries its pin only (not its hold)', [(G, "      if (out[at].pin === undefined && isKept(p)) out[at] = p;\n", "      if (out[at].pin === undefined && p.pin !== undefined) out[at] = p;\n")], ALL3, 600),
 ('L2f', 'LINE 2', 'the second visit takes the place of a pin the first visit has', [(G, "      if (out[at].pin === undefined && isKept(p)) out[at] = p;\n", "      if (isKept(p)) out[at] = p;\n")], ALL3, 600),
 ('L2g', 'LINE 2', 'an unmoved route is cut without the condition', [(G, "function cutLoops(points: readonly RoutePoint[]): RoutePoint[] | null {", "function cutLoops(points: readonly RoutePoint[], guard = true): RoutePoint[] | null {"), (G, "      if (out.slice(at + 1).some(isKept)) return null;\n", "      if (guard && out.slice(at + 1).some(isKept)) return null;\n"), (G, "  const cut = cutLoops(mapped);\n", "  const cut = cutLoops(mapped, moved.size > 0);\n")], ALL3, 600),
 ('L2h', 'LINE 2', 'an unmoved route is given up (does not end: the outer limit is the red)', [(G, " : (cut ?? mapped);\n", " : cut;\n")], [GT], 75),
 # LINE 3 — the reading
 ('L3a', 'LINE 3', 'the reach at 25 cm (graph.ts)', [(G, "import { d2, footOn, segD2, TOUCH_CM } from '../enceinte/plane.js';", "import { d2, footOn, segD2 } from '../enceinte/plane.js';\nconst TOUCH_CM = 25;")], ALL3, 600),
 ('L3b', 'LINE 3', 'the reach at 27 cm (graph.ts)', [(G, "import { d2, footOn, segD2, TOUCH_CM } from '../enceinte/plane.js';", "import { d2, footOn, segD2 } from '../enceinte/plane.js';\nconst TOUCH_CM = 27;")], ALL3, 600),
 ('L3c', 'LINE 3', 'the exact test back for two segments apart', [(G, "  if (s === null) return segD2(a, b, c, d) <= TOUCH2;\n", "  if (s === null) return segmentsMeet(a, b, c, d);\n")], ALL3, 600),
 ('L3d', 'LINE 3', 'the exact test back for two segments that share an end', [(G, "Math.min(footOn(u, s, v).d2, footOn(v, s, u).d2) <= TOUCH2;\n}", "Math.min(footOn(u, s, v).d2, footOn(v, s, u).d2) === 0;\n}")], ALL3, 600),
 ('L3e', 'LINE 3', 'the boxes of two segments compared without the reach', [(G, "  if (Math.max(a.x, b.x) + TOUCH_CM < Math.min(c.x, d.x) || Math.max(c.x, d.x) + TOUCH_CM < Math.min(a.x, b.x) || Math.max(a.y, b.y) + TOUCH_CM < Math.min(c.y, d.y) || Math.max(c.y, d.y) + TOUCH_CM < Math.min(a.y, b.y)) return false;\n", "  if (Math.max(a.x, b.x) < Math.min(c.x, d.x) || Math.max(c.x, d.x) < Math.min(a.x, b.x) || Math.max(a.y, b.y) < Math.min(c.y, d.y) || Math.max(c.y, d.y) < Math.min(a.y, b.y)) return false;\n")], ALL3, 600),
 ('L3f', 'LINE 3', 'a short segment read as a segment (laidPoints keeps every point)', [(G, "  const laid: number[] = [];\n  course.forEach((p, i) => {\n    while (laid.length > 0 && d2(", "  const laid: number[] = [];\n  course.forEach((p, i) => {\n    while (laid.length < 0 && d2(")], ALL3, 600),
 ('L3g', 'LINE 3', 'the unpinned point kept before a pinned one', [(G, "      if (!pinned(i) || pinned(laid[laid.length - 1])) return;\n", "      if (laid.length > 0) return;\n")], ALL3, 600),
 ('L3h', 'LINE 3', 'the two ends of a course not pinned', [(G, "  const pinned = (i: number): boolean => i === 0 || i === course.length - 1 || fixed(i);\n", "  const pinned = (i: number): boolean => fixed(i);\n")], ALL3, 600),
 ('L3i', 'LINE 3', 'the held and pinned points of a part not pinned (withoutCrossings)', [(G, "(i) => isKept(now[i]), (i) => joints.has(now[i]));", "() => false, (i) => joints.has(now[i]));")], ALL3, 600),
 ('L3j', 'LINE 3', 'the loop counted from the first point of a short stretch', [(G, "return [laid[m + 1] - 1, laid[n + 1] - 1];\n", "return [laid[m], laid[n + 1] - 1];\n")], ALL3, 600),
 ('L3k', 'LINE 3', 'the loop counted to the first point of a short stretch', [(G, "return [laid[m + 1] - 1, laid[n + 1] - 1];\n", "return [laid[m + 1] - 1, laid[n]];\n")], ALL3, 600),
 # LINE 3 — the third argument
 ('L3l', 'LINE 3', 'the third argument left out at the fold', [(G, "(a, b) => !avoid.some((s) => meets(a.at, b.at, s)), pts, new Set(", "(a, b) => !avoid.some((s) => meets(a.at, b.at, s)), [], new Set(")], ALL3, 600),
 ('L3m', 'LINE 3', 'the third argument left out at the merge', [(G, "withoutCrossings(cut, clear, r.points, moved)", "withoutCrossings(cut, clear, [], moved)")], ALL3, 600),
 ('L3n', 'LINE 3', 'the third argument left out at the hold', [(ST, "  }, points);\n", "  });\n")], ALL3, 600),
 ('L3o', 'LINE 3', 'a meeting passed over where only one of the two segments was given', [(G, "(i, j) => own(i) && own(j)", "(i, j) => own(i) || own(j)")], ALL3, 600),
 # LINE 3 — the chains
 ('L3p', 'LINE 3', 'one smoothed chain read exactly', [(C, "      if (level[i] < 2 && crossingOf(course(i)) !== null) {\n", "      if (level[i] < 2 && exactCross(course(i))) {\n"), (C, "\n/** The refusal of a chain whose lattice course meets the water off a deck end (C-0250). */", EXACT + "\n/** The refusal of a chain whose lattice course meets the water off a deck end (C-0250). */")], ALL3, 600),
 ('L3q', 'LINE 3', 'two courses read exactly (segments apart)', [(G, "      if (passNear(a, b, c, d, joint)) return true;\n", "      if (joint === null ? segmentsMeet(a, b, c, d) : passNear(a, b, c, d, joint)) return true;\n")], ALL3, 600),
 ('L3r', 'LINE 3', 'two chains not read', [(C, "        if (!coursesMeet(course(i), course(j), owner[i] === owner[j])) continue;\n", "        if (g.chains.length >= 0) continue;\n")], ALL3, 600),
 ('L3s', 'LINE 3', 'the boxes of two chains compared without the reach', [(C, "        if (!boxesMeet(boxes[i], boxes[j], 2 * TOUCH_CM)) continue;\n", "        if (!boxesMeet(boxes[i], boxes[j], 0)) continue;\n")], ALL3, 600),
 ('L3t', 'LINE 3', 'any point in common taken for a shared end, in one course', [(G, "      const s = m === n - 1 ? b : m === 0 && n + 2 === laid.length && samePoint(a, d) ? a : null;\n", "      const s = m === n - 1 ? b : samePoint(a, d) || samePoint(a, c) ? a : samePoint(b, c) || samePoint(b, d) ? b : null;\n")], ALL3, 600),
 ('L3u', 'LINE 3', 'any point in common taken for a shared end, between two courses', [(G, "  const ends = [p[0], p[p.length - 1]].filter((e) => samePoint(e, q[0]) || samePoint(e, q[q.length - 1]));\n", "  const ends = p.filter((e) => q.some((f) => samePoint(e, f)));\n")], ALL3, 600),
 ('L3v', 'LINE 3', 'the reach between two chains of one way at 26 cm', [(G, "lq.some((n, j) => d2(p[m], q[n]) <= 2 * TOUCH2 &&", "lq.some((n, j) => d2(p[m], q[n]) <= TOUCH2 &&")], ALL3, 600),
 ('L3w', 'LINE 3', 'that reach asked of every two chains', [(G, "  if (!street) return false;\n", "")], ALL3, 600),
 ('L3x', 'LINE 3', 'two ways of one street read as one way', [(C, "coursesMeet(course(i), course(j), owner[i] === owner[j])", "coursesMeet(course(i), course(j), wayRoute[owner[i]] === wayRoute[owner[j]])")], ALL3, 600),
 ('L3y', 'LINE 3', 'no two chains read as one way', [(C, "coursesMeet(course(i), course(j), owner[i] === owner[j])", "coursesMeet(course(i), course(j), false)")], ALL3, 600),
 ('L3z', 'LINE 3', 'the points laid into the shared end counted', [(G, " && !at.some(([[k, h], [k2, h2]]) => (i < k || i >= h) && (j < k2 || j >= h2))));\n", "));\n")], ALL3, 600),
 # LINE 3 — the fourth argument
 ('L3A', 'LINE 3', 'the fourth argument left out at the merge', [(G, "withoutCrossings(cut, clear, r.points, moved)", "withoutCrossings(cut, clear, r.points)")], ALL3, 600),
 ('L3B', 'LINE 3', 'the fourth argument left out at the fold', [(G, ", pts, new Set([stretch[0], stretch[stretch.length - 1]]));\n", ", pts);\n")], ALL3, 600),
 ('L3C', 'LINE 3', 'the fourth argument left out at the spur cut', [(C, "withoutCrossings(left, clear, [], new Set(left)) ?? withoutCrossings(left, clear);", "withoutCrossings(left, clear);")], ALL3, 600),
 ('L3D', 'LINE 3', 'no second reading at the spur cut', [(C, "withoutCrossings(left, clear, [], new Set(left)) ?? withoutCrossings(left, clear);", "withoutCrossings(left, clear, [], new Set(left));")], ALL3, 600),
 ('L3E', 'LINE 3', "the first end of the fold's stretch left out", [(G, "new Set([stretch[0], stretch[stretch.length - 1]])", "new Set([stretch[stretch.length - 1]])")], ALL3, 600),
 ('L3F', 'LINE 3', "the last end of the fold's stretch left out", [(G, "new Set([stretch[0], stretch[stretch.length - 1]])", "new Set([stretch[0]])")], ALL3, 600),
 ('L3G', 'LINE 3', "the joint's reach at 26 cm", [(G, "d2(course[laid[m]], course[laid[n]]) <= 2 * TOUCH2) return", "d2(course[laid[m]], course[laid[n]]) <= TOUCH2) return")], ALL3, 600),
 ('L3H', 'LINE 3', "the joint's points read only as the earlier of the two", [(G, "if ((joint(laid[m]) || joint(laid[n])) &&", "if (joint(laid[m]) &&")], ALL3, 600),
 ('L3I', 'LINE 3', "the joint's points read only as the later of the two", [(G, "if ((joint(laid[m]) || joint(laid[n])) &&", "if (joint(laid[n]) &&")], ALL3, 600),
 # LINE 4
 ('M12', 'LINE 4', "withoutSpurs hands withoutCrossings `() => true` for `clear` (both readings)", [(C, "withoutCrossings(left, clear, [], new Set(left)) ?? withoutCrossings(left, clear);", "withoutCrossings(left, () => true, [], new Set(left)) ?? withoutCrossings(left, () => true);")], ALL3, 600),
 ('M21', 'LINE 4', "withoutSpurs keeps a span's old index after a cut", [(C, "spans: r.spans.map((s) => ({ at: points.indexOf(pts[s.at]), bridge: s.bridge }))", "spans: r.spans.map((s) => ({ at: s.at, bridge: s.bridge }))")], ALL3 + [T + 'backbone/span.test.ts', T + 'backbone/water.test.ts'], 600),
 ('M22', 'LINE 4', "onGateSide keeps a span's old index after a cut", [(ST, "spans: spans.map((x) => ({ at: out.indexOf(points[x.at]), bridge: x.bridge }))", "spans: spans.map((x) => ({ at: x.at, bridge: x.bridge }))")], ALL3 + [T + 'backbone/span.test.ts', T + 'backbone/water.test.ts'], 600),
 ('M24', 'LINE 4', 'rewrite hands every route to the cut, moved or not (does not end: the outer limit is the red)', [(G, "  const out = moved.size > 0 ? cut && withoutCrossings(cut, clear, r.points, moved) : (cut ?? mapped);\n", "  const out = cut && withoutCrossings(cut, clear, r.points, moved);\n")], [GT], 75),
 ('M24b', 'LINE 4', "the same in round S5's form, without the course given (does not end)", [(G, "  const out = moved.size > 0 ? cut && withoutCrossings(cut, clear, r.points, moved) : (cut ?? mapped);\n", "  const out = cut && withoutCrossings(cut, clear, [], moved);\n")], [GT], 75),
 # LINE 5
 ('L5a', 'LINE 5', 'the pair left out is not listed', [(G, "      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'crossing' });\n", "")], ALL3, 600),
 ('L5b', 'LINE 5', "the pair is listed as 'both_pinned'", [(G, "distanceCm: dist, why: 'crossing' });\n", "distanceCm: dist, why: 'both_pinned' });\n")], ALL3, 600),
 ('L5c', 'LINE 5', "a gate near such a junction is listed as 'crossing' (the new reason asked first)", [(G, "    if (a.pin === 'gate' || b.pin === 'gate') {\n", "    if (alone.has(i) || alone.has(j)) {\n      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'crossing' });\n      continue;\n    }\n    if (a.pin === 'gate' || b.pin === 'gate') {\n")], ALL3, 600),
]


def apply(mirror, edits):
    saved = {}
    for f, old, new in edits:
        path = f'{mirror}/{f}'
        text = open(path).read()
        if f not in saved:
            saved[f] = text
        n = text.count(old)
        if n != 1:
            for g, t in saved.items():
                open(f'{mirror}/{g}', 'w').write(t)
            raise SystemExit(f'edit of {f} applies {n} times: {old[:70]!r}')
        open(path, 'w').write(text.replace(old, new))
    return saved


def restore(mirror, saved):
    for f, t in saved.items():
        open(f'{mirror}/{f}', 'w').write(t)


def main():
    cmd = sys.argv[1]
    if cmd == 'list':
        for m in M:
            print(m[0], '|', m[1], '|', m[2], '|', ' '.join(os.path.basename(t) for t in m[4]))
        print(len(M) - 1, 'mutants and the control')
        return
    if cmd == 'check':
        mirror = S + '/tree/plat'
        for m in M:
            saved = apply(mirror, m[3])
            restore(mirror, saved)
        print('every edit applies exactly once;', len(M) - 1, 'mutants')
        return
    if cmd == 'run':
        mirror = f'{S}/{sys.argv[2]}/plat'
        os.makedirs(OUT, exist_ok=True)
        env = dict(os.environ, PLAT_FUZZ_RUNS='1000', PLAT_FUZZ_SEED='20261225')
        for mid in sys.argv[3:]:
            if os.path.exists(f'{OUT}/{mid}.rc'):
                continue
            m = next(x for x in M if x[0] == mid)
            # a mirror left dirty by a killed run is made clean first
            for f in (G, C, ST):
                shutil.copyfile(f'{S}/tree/plat/{f}', f'{mirror}/{f}')
            saved = apply(mirror, m[3])
            try:
                with open(f'{OUT}/{mid}.log', 'w') as log:
                    # its own process group, so that the outer limit stops every worker of it and nothing else
                    p = subprocess.Popen(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', f'--outputFile={OUT}/{mid}.json', *m[4]], cwd=mirror, env=env, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
                    try:
                        rc = p.wait(timeout=m[5])
                    except subprocess.TimeoutExpired:
                        os.killpg(p.pid, signal.SIGKILL)
                        p.wait()
                        rc = 137
                        time.sleep(2)
            finally:
                restore(mirror, saved)
            left = subprocess.run(['pgrep', '-f', f'{mirror}/'], capture_output=True, text=True).stdout.split()
            open(f'{OUT}/{mid}.left', 'w').write(f'{len(left)} processes of this mirror left after the run\n')
            open(f'{OUT}/{mid}.rc', 'w').write(f'{rc}\n')
        return

    if cmd == 'sweep':
        # sweep <n>: every mutant without an .rc, n at a time, each worker in its own mirror m1..m<n>
        import queue, threading
        q = queue.Queue()
        for m in M:
            if not os.path.exists(f'{OUT}/{m[0]}.rc'):
                q.put(m[0])
        def work(k):
            while True:
                try: mid = q.get_nowait()
                except queue.Empty: return
                subprocess.run([sys.executable, __file__, 'run', f'm{k}', mid])
        ts = [threading.Thread(target=work, args=(k,)) for k in range(1, int(sys.argv[2]) + 1)]
        [x.start() for x in ts]; [x.join() for x in ts]
        missing = [m[0] for m in M if not os.path.exists(f'{OUT}/{m[0]}.rc')]
        print('mutants without an exit code:', missing)
        sys.exit(1 if missing else 0)
    if cmd == 'table':
        # the table with each result so far (markdown)
        print('| id | line | the mutant | tests | rc | result | red tests |')
        print('|---|---|---|---|---|---|---|')
        for m in M:
            rc = open(f'{OUT}/{m[0]}.rc').read().strip() if os.path.exists(f'{OUT}/{m[0]}.rc') else 'PENDING'
            red = ''
            try:
                r = json.load(open(f'{OUT}/{m[0]}.json'))
                red = f"{r['numFailedTests']} of {r['numTotalTests']}"
            except Exception:
                pass
            res = {'0': 'GREEN' if m[0] == 'CTRL' else 'SURVIVED', '1': 'killed', '137': 'killed (did not end: the outer limit)', 'PENDING': 'PENDING'}.get(rc, 'LOOK')
            print(f"| {m[0]} | {m[1]} | {m[2]} | {' '.join(os.path.basename(x).replace('.test.ts', '') for x in m[4])} | {rc} | {res} | {red} |")
        return


main()
