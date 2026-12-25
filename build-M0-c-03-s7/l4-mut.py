import subprocess,shutil,os,sys,filecmp,json
T='/home/user/maps-architecture/plat/packages/layout/'
M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s7/plat/packages/layout/'
O='/home/user/maps-scratch/waves/build-M0-c-03-s7/l4-mut/'
os.makedirs(O,exist_ok=True)
S='src/backbone/stage.ts'; G='src/backbone/graph.ts'
OUT='outward'; GR='graph'; CO='commit'
MUT=[
# LINE 4
('D1','the ray point however far',S," || far(on) > FRAME_RUN_STEPS * spacingCm","",[OUT]),
('D2','the foot first',S,"? [side] : [on, side];","? [side] : [side, on];",[OUT]),
('D3','the dry question asked of the first place alone',S,".find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));",".slice(0, 1).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));",[OUT]),
('D4','toEdge without the run beside',S,"nodes.length - run > BESIDE_NODES ? Math.min(run, first === -1 ? run : first) : first","first",[OUT]),
('D5','toEdge without the first rim node',S,"nodes.length - run > BESIDE_NODES ? Math.min(run, first === -1 ? run : first) : first","nodes.length - run > BESIDE_NODES ? run : -1",[OUT]),
('D6','toEdge without keep',S,"nodes.slice(0, Math.max(at + 1, keep))","nodes.slice(0, at + 1)",[OUT]),
('D7','the record outward uncut',S,"nodes: [r.nodes[gi], ...nodes] }","nodes: [r.nodes[gi], ...(outer ?? nodes)] }",[OUT]),
('D8','dry ignored in rimByGround',S,"if (onLand === bestDry ? d < bd || (d === bd && u < best) : onLand) {","if (d < bd || (d === bd && u < best)) {",[OUT]),
('D9','the bank node by distance alone when both kinds are there (not asked at the call)',S,"rimByGround(rg, from, own, mask, dryAt)","rimByGround(rg, from, own, mask)",[OUT]),
('D10','a dry one never displaced by a nearer dry one',S,"onLand === bestDry ? d < bd","onLand === bestDry && !onLand ? d < bd",[OUT]),
('D11','a wet nearer one displaces a dry one',S,"(d === bd && u < best) : onLand)","(d === bd && u < best) : onLand || d < bd)",[OUT]),
('D12','the bound at eight nodes inclusive',S,"nodes.length - run > BESIDE_NODES","nodes.length - run >= BESIDE_NODES",[OUT]),
('D13','the run beside the frame though the rim comes earlier',S,"Math.min(run, first === -1 ? run : first)","run",[OUT]),
('D14','beside within one step',S,"const BESIDE_STEPS = 2;","const BESIDE_STEPS = 1;",[OUT]),
('D15','the course not cut at all (LINES 1 to 3 as landed)',S,"const outNodes = outer === null ? null : cutAtEdge(outer);","const outNodes = outer;",[OUT]),
('D16','a cut on a bridge stays there',S,"return deck === undefined ? cut : outer.slice(0, deck.after + 1);","return cut;",[OUT]),
('D17','a node on the frame gets its own place again',S,"  if (far(side) === 0) return [];\n","",[OUT]),
('D18','no foot at all',S,"far(on) > FRAME_RUN_STEPS * spacingCm || (on.x === side.x && on.y === side.y) ? [side] : [on, side];","far(on) > FRAME_RUN_STEPS * spacingCm ? [] : [on];",[OUT]),
# LINES 1 and 2 where LINE 4 rewrote the code
('A2b','the frame point pushed as a second point',S,"if (end.beyond) raw.splice","if (end.beyond || true) raw.splice",[OUT]),
('A3b','the water rule dropped',S,".find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));",".find(() => true);",[OUT]),
('A4b','the bound at 1 m inclusive',S,"beyond: Math.abs(at.x - last.x) >= FRAME_REACH_CM || Math.abs(at.y - last.y) >= FRAME_REACH_CM","beyond: Math.abs(at.x - last.x) > FRAME_REACH_CM || Math.abs(at.y - last.y) > FRAME_REACH_CM",[OUT]),
('A5b','no foot for a node beyond the line',S,"  if (foot.x !== last.x || foot.y !== last.y) return [{ at: foot, beyond: false }];\n","",[OUT]),
('B1b','all rim nodes first',S,"const served = laddered(given, [from], [own], mask, 'through', name, first);","const served = laddered(given, [from], rim, mask, 'through', name, first);",[OUT]),
('B12b','the higher index of a tie',S,"(d === bd && u < best)","(d === bd && u > best)",[OUT]),
('B13b','nearest to the start, not to the own end',S,"rimByGround(rg, from, own, mask, dryAt)","rimByGround(rg, from, from, mask, dryAt)",[OUT]),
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
    cmd=['timeout','--kill-after=5','420','corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1']+['packages/layout/test/backbone/%s.test.ts'%t for t in tests]
    with open(O+id+'.log','w') as l: rc=subprocess.run(cmd,cwd=M+'../..',stdout=l,stderr=subprocess.STDOUT).returncode
    shutil.copy2(T+f,M+f); assert filecmp.cmp(T+f,M+f,shallow=False)
    red=[x.strip() for x in open(O+id+'.log') if ' FAIL ' in x][:1]
    open(O+id+'.rc','w').write(str(rc))
    print(id,what,'RED' if rc not in (0,) else 'SURVIVED',rc,(red or [''])[0][-150:],flush=True)
print('sweep done')
