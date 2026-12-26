import subprocess,shutil,sys,os,re,filecmp
T='/home/user/maps-architecture/plat/packages/kernel/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-05-fix-s22/plat/packages/kernel/'
O='/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/mutants2/'; os.makedirs(O,exist_ok=True)
IC='src/insert/insertChain.ts'; RW='src/insert/rewalk.ts'; SR='src/insert/snapRound.ts'; SO='test/insert/step3-5/shapeOracle.ts'
CG=['clearGround','rewalk']; GE=['gateEnds','gates','router']; TB=['takenBack']
short="shortcut && ctx.chainPath === 'watch' && ctx.extended !== true && ctx.own == null && nothingFiner(p, n)"
cut='''  const kept = log.writes.slice(m.log).filter((w) => isItemLive(p, { kind: w.kind, level: w.level, slot: w.slot }));
  log.writes.length = m.log;
  for (const w of kept) log.writes.push(w);
'''
seat='g.vertex >= 0 && g.vertex !== ends.a && g.vertex !== ends.b && d2(g, q) <= ATTRACT * ATTRACT'
srt='near.sort((u, w) => finer(u) - finer(w) || d2(u, q) - d2(w, q) || u.y - w.y || u.x - w.x)[0] ?? null'
MU=[
('L1-NOTEST',RW,'if (boxes.length > 1 && !foundIn(f, b)) return true;','',CG),
('L1-NO-ENTRY-BOX',RW,'(e === undefined || boxesMeet(e.box, b)) && faceMeetsBox','faceMeetsBox',CG),
('L1-ENTRY-BOX-ALONE',RW,' && faceMeetsBox(p, n, f, n, b);',';',CG),
('L1-PACKED-MISSED',RW,'(e === undefined || boxesMeet(e.box, b))','(e !== undefined && boxesMeet(e.box, b))',CG),
('L1-FIRST-ALONE',RW,'const all = boxes.reduce(','const all = boxes.slice(0, 1).reduce(',CG),
('L1-ONE-EACH',RW,'let askedTogether = 16;','let askedTogether = 1;',CG),
('L1-LAST-FIRST',RW,'for (const b of boxes) {','for (const b of [...boxes].reverse()) {',CG),
('L2-REACH',IC,'const reach = ATTRACT + 1;','const reach = 25;',CG),
('L2-TURN',IC,' || ux * dx + uy * dy > 0) return false;',') return false;',CG),
('L2-LAST-7',IC,'(hasNext ? 1 : 0)','1',CG),
('L2-EVERY-6',IC,'(hasNext ? 1 : 0)','0',CG),
('L2-L4',IC,'(n < 4 ? 1 : 0)','1',CG),
('L2-LIMIT',IC,' && tx.work.total + spent <= tx.workLimit','',CG),
('L2-BACK',IC,short,short.replace("ctx.chainPath === 'watch' && ",''),CG),
('L2-EXTENDED',IC,short,short.replace("ctx.extended !== true && ",''),CG),
('L2-OWN',IC,short,short.replace("ctx.own == null && ",''),CG),
('L2-FINER',IC,short,short.replace(" && nothingFiner(p, n)",''),CG),
('L2-OFF',IC,'let shortcut = true;','let shortcut = false;',CG),
('L2-SHORT-STEP',IC,'dx * dx + dy * dy < 4 * ATTRACT_SQ || ','',CG),
('L2-SHORT-LAST',IC,'ux * ux + uy * uy < 4 * ATTRACT_SQ || ','',CG),
('L2-DEGREE',IC,'if (h0 < 0 || O[h0 ^ 1] !== pprev || p.halfEdges.next[h0 ^ 1] !== h0) return false;','',CG),
('L2-ANY-NEIGHBOUR',IC," && outgoing(p, v).length === 2 && outgoing(p, v).every((h) => clear.has(p.halfEdges.origin[h ^ 1]))",'',CG),
('L3-G-UNJ-L0',IC,'breach === null && !outsideL0(ctx, from) && inFidelity(ctx, from, pa, pb)','breach === null && inFidelity(ctx, from, pa, pb)',GE),
('L4-NO-CUT',IC,cut,'',TB),
('L4-WHOLE',IC,cut,'  log.writes.length = m.log;\n',TB),
('L4-INSERTS-ONLY',IC,"filter((w) => isItemLive(","filter((w) => w.op !== 'insert' || isItemLive(",TB),
('L5-OFF',SR,'const seatOf = (q: LatticePoint): Port | null => {','const seatOf = (q: LatticePoint): Port | null => {\n    if (q.x < 1e9) return null;',GE),
('L5-START-ALONE',SR,'const seatB = ends.b >= 0 ? null : seatOf(pb);','const seatB = null as Port | null;',GE),
('L5-END-ALONE',SR,'const seatA = ends.a >= 0 ? null : seatOf(pa);','const seatA = null as Port | null;',GE),
('L5-RING-0',SR,'const PORT_RINGS: readonly number[] = [0, 2 * LATTICE.attractCm * LATTICE.attractCm, FIDELITY_SQ];','const PORT_RINGS: readonly number[] = [0];',GE),
('L5-ANY-LEVEL',SR,'finer(u) - finer(w) || ','',GE),
('L5-NO-FINER',SR,seat,seat+' && L[g.vertex] <= n',GE),
('L5-EXCLUSIVE',SR,seat,seat.replace('<= ATTRACT','< ATTRACT'),GE),
('L5-WIDER',SR,seat,seat.replace('ATTRACT * ATTRACT','ATTRACT * ATTRACT + 1'),GE),
('L5-EXACT-POINT',SR,seat,seat.replace('ATTRACT * ATTRACT','0'),GE),
('L5-TIE-Y',SR,srt,srt.replace('u.y - w.y','w.y - u.y'),GE),
('L5-TIE-X',SR,srt,srt.replace('u.x - w.x','w.x - u.x'),GE),
('L5-REOPENS',SR,'''[-1] : seatA !== null ? [0] : PORT_RINGS)''','''[-1] : seatA !== null && lost[ports.indexOf(seatA)] === 0 ? [0] : PORT_RINGS)''',GE),
('L5-JOINED-TOO',SR,seat,'g.vertex >= 0 && d2(g, q) <= ATTRACT * ATTRACT',GE),
('O-EXTRA-OUT',SO,None,None,['shapeOracle']),
('O-IDLE-OUT',SO,None,None,['shapeOracle']),
]
sel=sys.argv[1:]
for n,f,a,b,ts in MU:
    if sel and not any(n.startswith(s) for s in sel): continue
    rc=O+n+'.rc'
    if os.path.exists(rc): continue
    t=open(T+f).read()
    if a is None:
        m=re.search(r'export function shapeProblems\(.*?\n}\n',t,re.S); body=m.group(0); w='extraRows' if 'EXTRA' in n else 'idleRows'
        nb=re.sub(r'(, )?\.\.\.'+w+r'\(p\)','',body); assert nb!=body,body; t2=t.replace(body,nb)
    else:
        assert t.count(a)==1,(n,t.count(a)); t2=t.replace(a,b)
        if n=='L5-REOPENS':
            t2=t2.replace('const isStart = (g: Port): boolean => (ra < 0 ? g.vertex === ends.a : seatA !== null ?','const isStart = (g: Port): boolean => (ra < 0 ? g.vertex === ends.a : seatA !== null && lost[ports.indexOf(seatA)] === 0 ?')
    open(M+f,'w').write(t2)
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--project','kernel']+['packages/kernel/test/insert/step3-5/%s.test.ts'%x for x in ts],cwd=M+'../..',capture_output=True,text=True,env={**os.environ,'PLAT_FUZZ_RUNS':'1000','PLAT_FUZZ_SEED':'20261225'})
    out=r.stdout+r.stderr; open(O+n+'.log','w').write(out)
    shutil.copy2(T+f,M+f); assert filecmp.cmp(T+f,M+f,False)
    reds=re.findall(r'^ FAIL  \|kernel\| \S*/(\S+) > (.*)$',out,re.M)
    line=f"{n}\t{'KILLED' if r.returncode else 'ALIVE'}\t{len(set(reds))}\t"+' || '.join(sorted({a+': '+b[-90:] for a,b in reds}))[:900]
    open(O+'table.txt','a').write(line+'\n'); print(line,flush=True)
    open(rc,'w').write(str(r.returncode))
