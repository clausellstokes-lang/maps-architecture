#!/usr/bin/env python3
"""One mutant of check/M0-a-05-close-s18: mut.py NAME. Takes a free slot mirror (W/m0..m2), restores insert/ + step3-5 from
the tree mirror, applies the mutation (exact text, each replacement counted), runs the folder's tests at PLAT_FUZZ_RUNS=1000,
PLAT_FUZZ_SEED=5309, one worker (kernel; kernel-tiny / a census seed where the mutant asks), writes the red tests to
D/mut/NAME.failed.txt, restores the slot and proves it clean (diff -r against the tree mirror)."""
import json, os, shutil, subprocess, sys, time
W = '/home/user/maps-scratch/waves/check-M0-a-05/s18'; D = W + '/D'; M = D + '/mut'
SRC = 'packages/kernel/src/insert'; TST = 'packages/kernel/test/insert/step3-5'
IC, SR, RW, CERT, FID = SRC + '/insertChain.ts', SRC + '/snapRound.ts', SRC + '/rewalk.ts', TST + '/certificate.ts', TST + '/fidelity.ts'
GNEAR = """        if (!inInputBound(pa, pb, qx, qy)) continue;
        { const zd = (pb.x - pa.x) * (Y[t] - Y[s]) - (pb.y - pa.y) * (X[t] - X[s]); if (zd === 0) continue; const z1 = ((X[s] - pa.x) * (Y[t] - Y[s]) - (Y[s] - pa.y) * (X[t] - X[s])) / zd; const z2 = ((X[s] - pa.x) * (pb.y - pa.y) - (Y[s] - pa.y) * (pb.x - pa.x)) / zd; if (z1 < 0 || z1 > 1 || z2 < 0 || z2 > 1) continue; const zx = pa.x + z1 * (pb.x - pa.x); const zy = pa.y + z1 * (pb.y - pa.y); if ((qx - zx) * (qx - zx) + (qy - zy) * (qy - zy) > ATTRACT * ATTRACT) continue; }
        const tq = (qx - ax) * ux + (qy - ay) * uy;"""
FIFTH_OLD = """  if (!result.ok && boundRefusal(result) && !reentered(result)) {
    ctx.chainPath = 'back';
    ctx.endRules = true;
    let fifth = attempt(true, null, true);"""
R8_OLD = """    ctx.endStretch = true;
    const r8 = routed(ctx, log, a, b);
    ctx.endStretch = false;
    if (r8.ok && kept()) return r8;
    rollback(ctx, log, m);
    if (!r8.ok && r8.code === 'E_WORK_LIMIT') return r8;
"""
R8_BASE = """    for (const anchored of [false, true]) {
      ctx.endStretch = true;
      ctx.anchor = anchored ? { a: pa, b: pb, reach: FIDELITY } : null;
      const r8 = routed(ctx, log, a, b);
      ctx.endStretch = false;
      ctx.anchor = null;
      if (r8.ok && kept()) return r8;
      rollback(ctx, log, m);
      if (!r8.ok && r8.code === 'E_WORK_LIMIT') return r8;
    }
"""
R8_ANCH = """    ctx.endStretch = true;
    ctx.anchor = { a: pa, b: pb, reach: FIDELITY };
    const r8 = routed(ctx, log, a, b);
    ctx.endStretch = false;
    ctx.anchor = null;
    if (r8.ok && kept()) return r8;
    rollback(ctx, log, m);
    if (!r8.ok && r8.code === 'E_WORK_LIMIT') return r8;
"""
P5IN_OLD = """      if (reentered(fourth) || fourth.ok) return fourth;
"""
P5IN_NEW = P5IN_OLD + """      { const zcp = ctx.chainPath; ctx.chainPath = 'back'; ctx.endRules = true; let fifth = attempt(true, null, true); if (!fifth.ok && (!reentered(fifth) || ctx.fifth?.viaPorts === true) && fifth.code !== 'E_WORK_LIMIT') fifth = attempt(true, null, true, true); ctx.fifth = null; ctx.chainPath = zcp; if (fifth.ok) return fifth; }
"""
TC_OLD1 = "      for (const { x: x0, at: was } of tried) {\n        const m1 = markOf(ctx, log);"
TC_OLD2 = "if (!isVertexLive(p, x0) || p.vertices.x[x0] !== was.x || p.vertices.y[x0] !== was.y) {"
TC_OLD3 = "(p.vertices.x[rl.value.vertex] - at.x) * (p.vertices.x[rl.value.vertex] - at.x) + (p.vertices.y[rl.value.vertex] - at.y) * (p.vertices.y[rl.value.vertex] - at.y) <= bound2;"
# name: (list of (file, old, new, count), options)
MUT = {
 'CONTROL': ([], {'tiny': True, 'census': True}),
 'G-OFF': ([(IC, "      rollback(ctx, log, from);\n      const pa = dec.points[aIdx];", "      return null;\n      const pa = dec.points[aIdx];", 1)], {}),
 'G-ALONE': ([(SR, "          if (needs.length > 2) open = false;", "          if (needs.length > 0) open = false;", 1)], {}),
 'G-ONE': ([(SR, "          if (needs.length > 2) open = false;", "          if (needs.length > 1) open = false;", 1)], {}),
 'G-NEAR': ([(SR, "        if (!inInputBound(pa, pb, qx, qy)) continue;\n        const tq = (qx - ax) * ux + (qy - ay) * uy;", GNEAR, 1)], {}),
 'G-NOFREE': ([(IC, "freeSpots(ctx, pa, raysFrom(pa), PORT_SPOTS, true);", "ok([] as LatticePoint[]);", 1), (IC, "freeSpots(ctx, pb, raysFrom(pb), PORT_SPOTS, true);", "ok([] as LatticePoint[]);", 1)], {}),
 'G-NOVERT': ([(SR, "if (v !== ends.a && v !== ends.b && (!usable.has(v) || ends.ownVertices.has(v) || !inInputBound(pa, pb, X[v], Y[v]))) continue;", "if (v !== ends.a && v !== ends.b) continue;", 1)], {}),
 'G-UNJUDGED': ([(IC, "const breach = wholeBreach(ctx, from, [va, vb]);", "const breach = null as ClearanceBreach | null;", 1)], {}),
 'G-UNJ-FID': ([(IC, "if (breach === null && !outsideL0(ctx, from) && inFidelity(ctx, from, pa, pb)) {", "if (breach === null && !outsideL0(ctx, from)) {", 1)], {}),
 'G-UNJ-L0': ([(IC, "if (breach === null && !outsideL0(ctx, from) && inFidelity(ctx, from, pa, pb)) {", "if (breach === null && inFidelity(ctx, from, pa, pb)) {", 1)], {}),
 'G-UNJ-L0C': ([(IC, "if (breach === null && !outsideL0(ctx, from) && inFidelity(ctx, from, pa, pb)) {", "if (breach === null && inFidelity(ctx, from, pa, pb)) {", 1)], {'census': True}),
 'G-EARLY': ([(IC, "const g = ctx.fifth != null && prev >= 0 && l.code !== 'E_WORK_LIMIT' ? byPorts(j, before, -1) : null;", "const g = prev >= 0 && l.code !== 'E_WORK_LIMIT' ? byPorts(j, before, -1) : null;", 1),
              (IC, "if (ctx.fifth == null || re.code === 'E_WORK_LIMIT' || byPorts(", "if (re.code === 'E_WORK_LIMIT' || byPorts(", 1),
              (IC, "if (!r.ok && (ctx.fifth == null || r.code === 'E_WORK_LIMIT' || portRoute(", "if (!r.ok && (r.code === 'E_WORK_LIMIT' || portRoute(", 1)], {'census': True}),
 'G-NOSECOND': ([(IC, "    if (!fifth.ok && (!reentered(fifth) || ctx.fifth?.viaPorts === true) && fifth.code !== 'E_WORK_LIMIT') fifth = attempt(true, null, true, true);\n", "", 1)], {}),
 'G-TWIST': ([(IC, "    if (ctx.fifth?.viaPorts === true && ctx.fifth.twisted === true) return refuse({ code: 'E_INVARIANT', detail: REENTRY_DETAIL });\n", "", 1)], {}),
 'G-KEPT-L0': ([(IC, "    if (ctx.fifth != null && outsideL0(ctx, m)) return false;\n", "", 1)], {}),
 'LVL-OFF': ([(IC, "&& !reentered(result) && beyondL0()) result = err('E_LEVEL', outsideDetail(n));", "&& !reentered(result) && false) result = err('E_LEVEL', outsideDetail(n));", 1)], {}),
 'LVL-NEAR': ([(IC, "      if (!inBound) return true;", "      return true;", 1)], {}),
 'C-SPLIT': ([(CERT, "if (level > n || rules.split === false) continue;", "if (level > n || rules.split !== 0) continue;", 1)], {'only': 'certificate'}),
 'C-CONF': ([(CERT, "if (rules.conflict !== false) {", "if (rules.conflict === 0) {", 1)], {'only': 'certificate'}),
 'C-SHARE': ([(CERT, "if ((!shares && rules.share === false) || !close(e, f)) continue;", "if (!shares || !close(e, f)) continue;", 1), (CERT, "if (rules.share !== false) for (const [e, he] of list)", "if (rules.share === 0) for (const [e, he] of list)", 1)], {'only': 'certificate'}),
 'C-ALONE': ([(CERT, "const joint = rules.joint === false ? null : jointOf(A, segs, rules);", "const joint = rules.joint !== 0 ? null : jointOf(A, segs, rules);", 1)], {'only': 'certificate'}),
 'C-LEAK': ([(CERT, "const leaks = (v: number): boolean => rules.leak !== false && ", "const leaks = (v: number): boolean => rules.leak === 0 && ", 1)], {'only': 'certificate'}),
 'C-PAIR': ([(CERT, "if (rules.pair === false || g.level > n) return false;", "if (rules.pair !== 0 || g.level > n) return false;", 1)], {'only': 'certificate'}),
 'C-RIM': ([(CERT, "const grow = rules.rim === false ? 0 : RIM;", "const grow = 0;", 1), (CERT, "const ground2 = rules.rim === false ? BOUND2 : GROUND2;", "const ground2 = BOUND2;", 1)], {'only': 'certificate'}),
 'S-PLAIN': ([(IC, R8_OLD, R8_ANCH, 1)], {'census': True}),
 'R8-RESTORE': ([(IC, R8_OLD, R8_BASE, 1)], {'census': True}),
 'P5-INSIDE': ([(IC, P5IN_OLD, P5IN_NEW, 1), (IC, FIFTH_OLD, FIFTH_OLD.replace("if (!result.ok && boundRefusal(result) && !reentered(result)) {", "if (false) {"), 1)], {'census': True}),
 'P5-ENDRULES': ([(IC, FIFTH_OLD, FIFTH_OLD.replace("ctx.endRules = true;", "ctx.endRules = false;"), 1)], {'census': True}),
 'P5-NOEXT': ([(IC, FIFTH_OLD, FIFTH_OLD.replace("attempt(true, null, true)", "attempt(false, null, true)"), 1)], {'census': True}),
 'P5-NOEXT2': ([(IC, FIFTH_OLD, FIFTH_OLD.replace("attempt(true, null, true)", "attempt(false, null, true)"), 1), (IC, "fifth = attempt(true, null, true, true);", "fifth = attempt(false, null, true, true);", 1)], {}),
 'DEPTH': ([(SR, "check(depth <= ((ctx.strip ?? ctx.fifth ?? null) !== null ? MAX_DEPTH_THIRD : MAX_DEPTH), 'the router does not converge');", "check(depth <= ((ctx.strip ?? null) !== null ? MAX_DEPTH_THIRD : MAX_DEPTH), 'the router does not converge');", 1)], {'census': True}),
 'FAR2': ([(IC, "const far = found.filter((f) => f.d > RELAND_SQ).slice(0, RELAND_MAX)", "const far = found.filter((f) => f.d > RELAND_SQ).slice(0, 2)", 1)], {}),
 'F-FIRST': ([(FID, "segs: g.pts.flatMap((a) => h.pts.map((b) => [a, b] as const)) });", "segs: [[g.pts[0], h.pts[0]] as const] });", 1)], {}),
 'F-WIDE': ([(FID, "const FIDELITY_SQ = 8 * 26 * 26;", "const FIDELITY_SQ = (2 * Math.SQRT2 * 26 + 26) ** 2;", 1), (FID, "if (far > FIDELITY_CM + 1e-9) out.push(", "if (far > FIDELITY_CM + 26 + 1e-9) out.push(", 1)], {}),
 'E-TIES-Y': ([(IC, "all.sort((u, w) => u.d - w.d || u.at.y - w.at.y || u.at.x - w.at.x);", "all.sort((u, w) => u.d - w.d || w.at.y - u.at.y || u.at.x - w.at.x);", 1)], {'tiny': True}),
 'TRYCUTS-CACHED': ([(IC, TC_OLD1, "      const X = p.vertices.x;\n      const Y = p.vertices.y;\n" + TC_OLD1, 1), (IC, TC_OLD2, "if (!isVertexLive(p, x0) || X[x0] !== was.x || Y[x0] !== was.y) {", 1),
                     (IC, TC_OLD3, "(X[rl.value.vertex] - at.x) * (X[rl.value.vertex] - at.x) + (Y[rl.value.vertex] - at.y) * (Y[rl.value.vertex] - at.y) <= bound2;", 1)], {'tiny': True}),
 'MK-2': ([(RW, "    const box = segmentBox(X[a], Y[a], X[b], Y[b], REACH);", "    const box = segmentBox(X[a], Y[a], X[b], Y[b], 1);", 1)], {}),
}
def sh(cmd, cwd, env=None, log=None):
    e = dict(os.environ); e.update(env or {})
    with open(log, 'a') as f:
        return subprocess.run(cmd, shell=True, cwd=cwd, env=e, stdout=f, stderr=subprocess.STDOUT).returncode
def restore(slot):
    for d in (SRC, TST):
        shutil.rmtree(f'{slot}/plat/{d}'); shutil.copytree(f'{W}/tree/plat/{d}', f'{slot}/plat/{d}')
def failed(js):
    try: d = json.load(open(js))
    except Exception as ex: return None, [f'NO JSON: {ex}']
    out = []
    for f in d['testResults']:
        if f.get('status') == 'failed' and not f['assertionResults']: out.append(os.path.basename(f['name']) + ' :: FILE FAILED :: ' + (f.get('message') or '')[:300].replace('\n', ' '))
        for t in f['assertionResults']:
            if t['status'] == 'failed': out.append(os.path.basename(f['name']) + ' :: ' + t['fullName'] + ' :: ' + ' '.join(t.get('failureMessages') or [])[:260].replace('\n', ' '))
    return (d['numPassedTests'], d['numTotalTests']), out
def main(name):
    edits, opt = MUT[name]
    slot = None
    while slot is None:
        for i in range(3):
            try: os.mkdir(f'{W}/m{i}.lock'); slot = f'{W}/m{i}'; lock = f'{W}/m{i}.lock'; break
            except FileExistsError: pass
        if slot is None: time.sleep(5)
    try:
        restore(slot)
        for f, old, new, count in edits:
            path = f'{slot}/plat/{f}'; text = open(path).read()
            if text.count(old) != count: raise SystemExit(f'{name}: {f}: expected {count} of {old[:60]!r}, found {text.count(old)}')
            open(path, 'w').write(text.replace(old, new))
        log = f'{M}/{name}.log'; open(log, 'w').write(f'{name} in {slot}\n')
        sh(f'diff -r {W}/tree/plat/{SRC} {slot}/plat/{SRC}; diff -r {W}/tree/plat/{TST} {slot}/plat/{TST}', slot, log=f'{M}/{name}.diff')
        env = {'PLAT_FUZZ_RUNS': '1000', 'PLAT_FUZZ_SEED': '5309'}
        files = TST + ('/certificate.test.ts' if opt.get('only') == 'certificate' else '/')
        lines = []
        projects = ['kernel'] + (['kernel-tiny'] if opt.get('tiny') else [])
        for pr in projects:
            js = f'{M}/{name}.{pr}.json'
            rc = sh(f'corepack pnpm exec vitest run --project {pr} --maxWorkers=1 --reporter=default --reporter=json --outputFile.json={js} {files}', slot + '/plat', env, log)
            tot, red = failed(js)
            lines.append(f'## {pr}: rc {rc}, passed/total {tot}, red {len(red)}'); lines += red
        if opt.get('census'):
            for seed in ('5501', '-6203'):
                cases = f'{M}/{name}.census.{seed}.cases'
                if os.path.exists(cases): os.remove(cases)
                rc = sh(f'corepack pnpm exec vitest run --project kernel --maxWorkers=1 {TST}/bfuzz.test.ts {TST}/fidelity.test.ts', slot + '/plat', {'PLAT_FUZZ_SEED': seed, 'PLAT_FUZZ_CASELOG': cases}, log)
                lines.append(f'## census {seed}: rc {rc}')
        open(f'{M}/{name}.failed.txt', 'w').write('\n'.join(lines) + '\n')
        print('\n'.join(lines))
    finally:
        restore(slot)
        clean = subprocess.run(f'diff -rq {W}/tree/plat/packages {slot}/plat/packages -x node_modules -x dist', shell=True, capture_output=True, text=True).stdout.strip()
        print('slot restored:', 'clean' if clean == '' else 'NOT CLEAN ' + clean)
        os.rmdir(lock)
main(sys.argv[1])
