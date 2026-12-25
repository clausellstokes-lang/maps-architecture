#!/usr/bin/env python3
"""mut.py <mirror dir> <id> ...  — one mutant at a time in ONE mirror, one worker, each with its own log and .rc in D/mut.
A mutant is one exact text replacement (count checked) in a source file of the mirror, taken afresh from the tree; the file is
restored from the tree after the run and compared. rc 0 = SURVIVED (the tests stayed green), rc != 0 = red, 124 = time limit."""
import sys, os, subprocess, shutil, filecmp, json, time
TREE = '/home/user/maps-architecture/plat'
D = '/home/user/maps-scratch/waves/check-M0-c-03/s7'
S = 'packages/layout/src/backbone/stage.ts'
G = 'packages/layout/src/backbone/graph.ts'
T = 'packages/layout/test/backbone/'
OUT = [T + 'outward.test.ts']
GC = [T + 'graph.test.ts', T + 'commit.test.ts']
M = {
 # LINE 1
 'L1-a': (S, "else if (!meetsWaterOff(prev.at, end.at, sides, prev.pin === 'deck_end' ? [prev.at] : [])) raw[raw.length - 1] = { ...last, at: end.at, pin: 'frame' };", "else if (false) raw[raw.length - 1] = { ...last, at: end.at, pin: 'frame' };", OUT, "the node's place kept under 1 m"),
 'L1-b': (S, "if (end.beyond) raw.splice(", "if (true) raw.splice(", OUT, "the frame point pushed as a second point under 1 m"),
 'L1-c': (S, ".find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));\n      if (end !== undefined) {", ".find(() => true);\n      if (end !== undefined) {", OUT, "the water rule dropped at the stub"),
 'L1-d': (S, "else if (!meetsWaterOff(prev.at, end.at, sides, prev.pin === 'deck_end' ? [prev.at] : [])) raw", "else if (true) raw", OUT, "the new last segment not asked about water"),
 'L1-e': (S, "if (foot.x !== last.x || foot.y !== last.y) return [{ at: foot, beyond: false }];", "if (foot.x !== last.x || foot.y !== last.y) return [];", OUT, "no foot for a node beyond the line"),
 'L1-f': (S, "const FRAME_REACH_CM = 100;", "const FRAME_REACH_CM = 101;", OUT, "the bound at 1 m inclusive"),
 'L1-g': (S, "Math.abs(at.x - last.x) >= FRAME_REACH_CM || Math.abs(at.y - last.y) >= FRAME_REACH_CM", "Math.abs(at.x - last.x) >= FRAME_REACH_CM && Math.abs(at.y - last.y) >= FRAME_REACH_CM", OUT, "beyond only where both axes are 1 m off"),
 # LINE 2
 'L2-a': (S, "const served = laddered(given, [from], [own], mask, 'through', name, first);", "const served = laddered(given, [from], rim, mask, 'through', name, first);", OUT, "all rim nodes first"),
 'L2-b': (S, "const bank = rimByGround(rg, from, own, mask, dryAt);", "const bank = rim.filter((u) => u !== own).reduce((b, u) => { const q = (v: number): number => (v === -1 ? Infinity : (pts[v].x - pts[own].x) ** 2 + (pts[v].y - pts[own].y) ** 2); return q(u) < q(b) ? u : b; }, -1); void dryAt;", OUT, "the nearest other rim node, not asked whether the ground reaches it"),
 'L2-c': (S, "|| !(g.weights[e] < Infinity) || rg.deckOf[e] !== -1) continue;", "|| !(g.weights[e] < Infinity)) continue;", OUT, "decks open in rimByGround"),
 'L2-d': (S, "outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });", "outwards.push({ ordinal: g.ordinal, nodes: r.nodes.slice(gi) });", OUT, "the recorded nodes S3's"),
 'L2-e': (S, "['bank', bank === -1 ? [] : [bank], new Set(rg.decks.map((d) => d.id))],", "['bank', bank === -1 ? [] : [bank], undefined],", OUT, "the way to the bank's node with decks open"),
 'L2-f': (S, "...taken.map((x) => ({ ...x, target })));", "...taken);", OUT, "the target not said on the rung"),
 'L2-g': (S, "['bank', bank === -1 ? [] : [bank], new Set(rg.decks.map((d) => d.id))],", "['bank', [], new Set(rg.decks.map((d) => d.id))],", OUT, "the bank step skipped"),
 'L2-h': (S, "d < bd || (d === bd && u < best)", "d < bd || (d === bd && u > best)", OUT, "the higher index on a tie"),
 'L2-i': (S, "outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });", "outwards.push({ ordinal: g.ordinal, nodes: [...nodes] });", OUT, "the record without the node inside the edge"),
 'L2-j': (S, "seen[v] === 1 || mask[v] !== 1 || !(g.weights[e] < Infinity)", "seen[v] === 1 || !(g.weights[e] < Infinity)", OUT, "the mask not read in rimByGround"),
 'L2-k': (S, "rungs.push(...first.filter((x) => x.rung !== 'unserved'), ...taken", "rungs.push(...first, ...taken", OUT, "unserved left in a served road's record"),
 'L2-l': (S, "if (served !== null || cutShort(first)) {", "if (served !== null) {", OUT, "a search cut at route.nodes goes on to the next target"),
 # LINE 3
 'L3-a': (G, "const [gate, fork] = a.pin === 'gate' ? [ri, rj] : [rj, ri];", "const [gate, fork] = a.pin === 'gate' ? [rj, ri] : [ri, rj];", GC, "the gate merged into the fork"),
 'L3-b': (G, "if (dist < GATE_FORK_CM && (a.pin === null || b.pin === null) && !alone.has(i)", "if (dist < GATE_FORK_CM && !alone.has(i)", GC, "two pins merged"),
 'L3-c': (G, "if (dist < GATE_FORK_CM && (a.pin", "if (dist < mergeCm && (a.pin", GC, "the bound at 8 m"),
 'L3-d': (G, "        rep[fork] = gate;\n        merges.push({ kept: nodes[gate].at, merged: nodes[fork].at, distanceCm: dist });", "        rep[fork] = gate;", GC, "the merge not recorded"),
 'L3-e': (G, "(a.pin === null || b.pin === null) && !alone.has(i) && !alone.has(j)) {", "(a.pin === null || b.pin === null)) {", GC, "the test of alone left out (time limit)"),
 'L3-f': (G, "if (dist < GATE_FORK_CM && (a.pin", "if (dist <= GATE_FORK_CM && (a.pin", GC, "the bound inclusive"),
 'L3-g': (G, "    const dist = Math.sqrt(d2);\n    if (a.pin === 'gate'", "    const dist = Math.sqrt((a.at.x - b.at.x) ** 2 + (a.at.y - b.at.y) ** 2) + 0 * d2;\n    if (a.pin === 'gate'", GC, "the roots' distance read, not the pair's own"),
 'L3-h': (G, "(a.pin === null || b.pin === null) && !alone.has(i) && !alone.has(j)) {", "(a.pin === null || b.pin === null) && !alone.has(i)) {", GC, "alone asked of one of the pair only (time limit)"),
 'L3-i': (G, "      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'gate' });", "      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: alone.has(i) || alone.has(j) ? 'crossing' : 'gate' });", GC, "a gate's pair with a node of alone reported as crossing"),
 'L3-j': (G, "if (dist < GATE_FORK_CM && (a.pin === null || b.pin === null) && !alone.has(i) && !alone.has(j)) {", "if (false) {", GC, "no merge into the gate at all (the base)"),
 # LINE 4
 'L4-a': (S, "|| far(on) === 0 || far(on) > FRAME_RUN_STEPS * spacingCm ||", "|| far(on) === 0 ||", OUT, "the ray's point however far"),
 'L4-b': (S, "? [side] : [on, side];", "? [side] : [side, on];", OUT, "the foot first"),
 'L4-c': (S, ".find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));\n      if (end !== undefined) {", ".slice(0, 1).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));\n      if (end !== undefined) {", OUT, "the dry question asked of the first place alone"),
 'L4-d': (S, "const at = nodes.length - run > BESIDE_NODES ? Math.min(run, first === -1 ? run : first) : first;", "const at = first;", OUT, "toEdge without the run beside"),
 'L4-e': (S, "const at = nodes.length - run > BESIDE_NODES ? Math.min(run, first === -1 ? run : first) : first;", "const at = nodes.length - run > BESIDE_NODES ? run : -1; void first;", OUT, "toEdge without the first rim node"),
 'L4-f': (S, "nodes.slice(0, Math.max(at + 1, keep));", "nodes.slice(0, at + 1); void keep;", OUT, "toEdge without keep"),
 'L4-g': (S, "outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });", "outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...(outer ?? nodes)] });", OUT, "the record outward uncut"),
 'L4-h': (S, "const bank = rimByGround(rg, from, own, mask, dryAt);", "const bank = rimByGround(rg, from, own, mask); void dryAt;", OUT, "dry not asked at the call (ignored)"),
 'L4-i': (S, "if (onLand === bestDry ? d < bd || (d === bd && u < best) : onLand) {", "if (d < bd || (d === bd && u < best)) {", OUT, "the bank's node by distance alone when both kinds are there"),
 'L4-j': (S, "const BESIDE_NODES = 8;", "const BESIDE_NODES = 9;", OUT, "nine nodes beside the frame allowed"),
 'L4-k': (S, "return deck === undefined ? cut : outer.slice(0, deck.after + 1);", "return cut; void deck;", OUT, "a cut in the middle of a bridge stays there"),
 'L4-l': (S, "const outNodes = outer === null ? null : cutAtEdge(outer);", "const outNodes = outer === null ? null : outer;", OUT, "the course not cut at all"),
 'L4-m': (S, "if (onLand === bestDry ? d < bd || (d === bd && u < best) : onLand) {", "if (onLand === bestDry ? d < bd || (d === bd && u < best) : !onLand) {", OUT, "a wet node before a dry one"),
 'L4-n': (S, "const FRAME_RUN_STEPS = 2;", "const FRAME_RUN_STEPS = 3;", OUT, "three lattice steps straight on"),
 'L4-o': (S, "const BESIDE_STEPS = 2;", "const BESIDE_STEPS = 1;", OUT, "beside within one step"),
 'L4-p': (S, "const at = nodes.length - run > BESIDE_NODES ? Math.min(run, first === -1 ? run : first) : first;", "const at = nodes.length - run > BESIDE_NODES ? run : first;", OUT, "the run's start though the rim comes first"),
 'L4-q': (S, "const BESIDE_NODES = 8;", "const BESIDE_NODES = 7;", OUT, "eight nodes beside the frame are cut"),
 'L4-r': (S, "    if (rim[u] === 1) {\n      const onLand = dry(u);", "    if (rim[u] === 1) {\n      const onLand = dry(u) || true;", OUT, "dry ignored inside rimByGround"),
}
LIMIT = {'L3-e': 150, 'L3-h': 150}

def run(mirror, mid):
    rcf = f'{D}/mut/{mid}.rc'
    if os.path.exists(rcf):
        return
    f, old, new, tests, what = M[mid]
    src = open(f'{TREE}/{f}').read()
    n = src.count(old)
    if n != 1:
        open(f'{D}/mut/{mid}.log', 'w').write(f'NOT APPLIED: {n} places for the old text\n'); open(rcf, 'w').write('97\n'); return
    open(f'{mirror}/{f}', 'w').write(src.replace(old, new))
    env = dict(os.environ, PLAT_FUZZ_SEED='697821214', PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'])
    t0 = time.time()
    try:
        p = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--bail=1', *tests], cwd=mirror, env=env, stdout=open(f'{D}/mut/{mid}.log', 'w'), stderr=subprocess.STDOUT, timeout=LIMIT.get(mid, 1500))
        rc = p.returncode
    except subprocess.TimeoutExpired:
        rc = 124
        subprocess.run(['pkill', '-f', f'{mirror}/node_module[s]'])
    shutil.copyfile(f'{TREE}/{f}', f'{mirror}/{f}')
    same = filecmp.cmp(f'{TREE}/{f}', f'{mirror}/{f}', shallow=False)
    open(f'{D}/mut/{mid}.log', 'a').write(f'\n[mut] {mid}: {what}; rc={rc}; {time.time()-t0:.0f}s; restored={same}\n')
    open(rcf, 'w').write(f'{rc}\n')

if __name__ == '__main__':
    mirror = sys.argv[1]
    for mid in sys.argv[2:]:
        run(mirror, mid)
    open(f'{mirror}.mutdone', 'w').write('done\n')
