import subprocess,shutil,os,sys,filecmp,json
T='/home/user/maps-architecture/plat/packages/layout/'
M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s7/plat/packages/layout/'
O='/home/user/maps-scratch/waves/build-M0-c-03-s7/mut/'
os.makedirs(O,exist_ok=True)
S='src/backbone/stage.ts'; G='src/backbone/graph.ts'
OUT='outward'; GR='graph'; CO='commit'
MUT=[
# id, file, old, new, tests
('A1','node place kept',S,"else if (!meetsWaterOff(prev.at, end.at, sides, prev.pin === 'deck_end' ? [prev.at] : [])) raw[raw.length - 1] = { ...last, at: end.at, pin: 'frame' };","",[OUT]),
('A2','the frame point pushed as a second point',S,"if (end.beyond) raw.splice","if (end.beyond || true) raw.splice",[OUT]),
('A3','the water rule dropped',S,"end !== null && !faces.some((ring) => segmentMeetsRing(ring, last.at, end.at))","end !== null",[OUT]),
('A4','the bound at 1 m taken as inclusive',S,"beyond: Math.abs(at.x - last.x) >= FRAME_REACH_CM || Math.abs(at.y - last.y) >= FRAME_REACH_CM","beyond: Math.abs(at.x - last.x) > FRAME_REACH_CM || Math.abs(at.y - last.y) > FRAME_REACH_CM",[OUT]),
('A5','no foot for a node beyond the line',S,"  if (foot.x !== last.x || foot.y !== last.y) return { at: foot, beyond: false };\n","",[OUT]),
('A6','one axis enough',S,">= FRAME_REACH_CM || Math","> FRAME_REACH_CM && Math",[OUT]),
('A7','the new last segment not asked',S,"else if (!meetsWaterOff(prev.at, end.at, sides, prev.pin === 'deck_end' ? [prev.at] : [])) raw","else raw",[OUT]),
('B1','all rim nodes first (the base)',S,"const served = laddered(given, [from], [own], mask, 'through', name, first);","const served = laddered(given, [from], rim, mask, 'through', name, first);",[OUT]),
('B2','the nearest rim node, not asked whether it is reached',S,"const bank = rimByGround(rg, from, own, mask);","const bank = rim.reduce((b, i) => { const d = (n: number): number => (pts[n].x - pts[own].x) ** 2 + (pts[n].y - pts[own].y) ** 2; return d(i) < d(b) ? i : b; }, rim[0]);",[OUT]),
('B3','decks open in that question',S," || rg.deckOf[e] !== -1) continue;",") continue;",[OUT]),
('B4','the recorded nodes S3s',S,"nodes: [r.nodes[gi], ...nodes] }","nodes: r.nodes.slice(gi) }",[OUT]),
('B5','the record without the node inside the edge',S,"nodes: [r.nodes[gi], ...nodes] }","nodes }",[OUT]),
('B6','decks open in the search for the bank',S,"new Set(rg.decks.map((d) => d.id))","undefined",[OUT]),
('B7','the target not said',S,"...taken.map((x) => ({ ...x, target }))","...taken",[OUT]),
('B8','no third target',S,"      ['rim', rim, undefined],\n","",[OUT]),
('B9','unserved left in the record of a served road',S,"...first.filter((x) => x.rung !== 'unserved')","...first",[OUT]),
('B10','a cut search goes on to the next target',S,"if (served !== null || cutShort(first)) {","if (served !== null) {",[OUT]),
('B11','the mask not read',S," || mask[v] !== 1 || !(g.weights"," || !(g.weights",[OUT]),
('B12','the higher index of a tie',S,"(d === bd && u < best)","(d === bd && u > best)",[OUT]),
('B13','nearest to the start, not to the own end',S,"const bank = rimByGround(rg, from, own, mask);","const bank = rimByGround(rg, from, from, mask);",[OUT]),
('B14','closed edges open in the question',S," || !(g.weights[e] < Infinity)","",[OUT]),
('C1','the gate merged into the fork',G,"const [gate, fork] = a.pin === 'gate' ? [ri, rj] : [rj, ri];","const [gate, fork] = a.pin === 'gate' ? [rj, ri] : [ri, rj];",[GR,CO]),
('C2','two pins merged',G,"dist < GATE_FORK_CM && (a.pin === null || b.pin === null) &&","dist < GATE_FORK_CM &&",[GR,CO]),
('C3','the bound at 8 m',G,"const GATE_FORK_CM = 100;","const GATE_FORK_CM = 800;",[GR,CO]),
('C4','a merge not recorded',G,"        merges.push({ kept: nodes[gate].at, merged: nodes[fork].at, distanceCm: dist });\n","",[GR,CO]),
('C5','alone left out (never returns)',G," && !alone.has(i) && !alone.has(j)) {\n        const [gate",") {\n        const [gate",[GR,CO]),
('C6','the bound inclusive',G,"dist < GATE_FORK_CM &&","dist <= GATE_FORK_CM &&",[GR,CO]),
('C7','no merge at all (the base)',G,"if (dist < GATE_FORK_CM &&","if (dist < 0 &&",[GR,CO]),
('C8','the merged node is the pair own, not its root',G,"rep[fork] = gate;","rep[a.pin === 'gate' ? j : i] = gate;",[GR,CO]),
('C9','only one of the pair asked of alone (j)',G," && !alone.has(i) && !alone.has(j)) {\n        const [gate"," && !alone.has(i)) {\n        const [gate",[GR,CO]),
('C10','the distance of the roots, not the pair',G,"const dist = Math.sqrt(d2);","const dist = Math.max(Math.sqrt(d2), len(a.at, b.at));",[GR,CO]),
]
want=sys.argv[1:]
for id,what,f,old,new,tests in MUT:
    if want and id not in want: continue
    if os.path.exists(O+id+'.rc'): continue
    src=open(T+f).read()
    assert src.count(old)==1,(id,src.count(old))
    for d in ('src/backbone','test/backbone'):
        for n in os.listdir(T+d):
            if not os.path.exists(M+d+'/'+n) or not filecmp.cmp(T+d+'/'+n,M+d+'/'+n,shallow=False): shutil.copy2(T+d+'/'+n,M+d+'/'+n)
    open(M+f,'w').write(src.replace(old,new))
    cmd=['timeout','--kill-after=5','150','corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1']+['packages/layout/test/backbone/%s.test.ts'%t for t in tests]
    with open(O+id+'.log','w') as l: rc=subprocess.run(cmd,cwd=M+'../..',stdout=l,stderr=subprocess.STDOUT).returncode
    shutil.copy2(T+f,M+f); assert filecmp.cmp(T+f,M+f,shallow=False)
    red=[x.strip() for x in open(O+id+'.log') if ' FAIL ' in x][:1]
    open(O+id+'.rc','w').write(str(rc))
    print(id,what,'RED' if rc not in (0,) else 'SURVIVED',rc,(red or [''])[0][-150:],flush=True)
print('sweep done')
