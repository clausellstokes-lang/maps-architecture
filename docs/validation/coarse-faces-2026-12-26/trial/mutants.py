import subprocess,re
F='/home/user/maps-scratch/s12-fin/plat/'; C=F+'packages/layout/src/growth/capacity.ts'; Lg=F+'packages/layout/src/growth/legality.ts'
M=[
('the bound is the top alone',C,"const most = (law.bandHa[0] + law.bandHa[1]) * HA_CM2;","const most = law.bandHa[1] * HA_CM2;"),
('a face at the bound is taken',C,"g.faces[i].areaCm2 > most)","g.faces[i].areaCm2 >= most)"),
('a part below the floor is allowed',C,"if (Math.min(...parts) < least) return count(why, 'small');",""),
('sides before dead ends',C,"a.how === 'end' ? -1 : 1","a.how === 'end' ? 1 : -1"),
('the first street found, not the best',C,"(a.how === b.how ? Math.max(...a.parts) - Math.max(...b.parts) :","(a.how === b.how ? 0 :"),
('straight headings alone',C,"const TURNS = [0, -0.5, 0.5, -1, 1];","const TURNS = [0];"),
('no second and third pass',C,"const PASSES = [0, 1, 2];","const PASSES = [0];"),
('no third pass',C,"const PASSES = [0, 1, 2];","const PASSES = [0, 1];"),
('a way is crossed as in S5c',C,"matrix: { preset: 'organic', act: () => 'T' }, ",""),
('a start beside a junction',C,"if (how === 'side' && junctions.some(","if (false && junctions.some("),
('the far land before the faces is never read again',C,"if (out.laid.some((l) => l.how !== 'join')) far = piecesOf(farLand());",""),
('no far land',C,"  let far = piecesOf(farLand());","  let far: number[][] = [];"),
('any gain of far land is enough',C,"(piece.length - c.rest) * lattice.cellAreaCm2 > FAR_PIECE_CM2)","c.rest < piece.length)"),
('of a pair the open one may go on',C,"Number(a.open) - Number(b.open) || ",""),
('of a pair the shorter goes on',C,"b.tail - a.tail ||","a.tail - b.tail ||"),
('of a pair the one that starts there goes on',C,"Math.sign(b.at) - Math.sign(a.at)","Math.sign(a.at) - Math.sign(b.at)"),
('12 m counts as short',C,"if (tail >= SHORT_TAIL_CM) continue;","if (tail > SHORT_TAIL_CM) continue;"),
('the tail behind a street of the close stays',C,"if (at > 0 && tail < SHORT_TAIL_CM) endAt(o,","if (false) endAt(o,"),
('5 m is within the reach',Lg,"!(g.d2 < bestD2)) continue;\n    const v = sub(g.at, at);\n    if (v.x * (at.x","!(g.d2 <= bestD2)) continue;\n    const v = sub(g.at, at);\n    if (v.x * (at.x"),
('a way beside the end',Lg,"    if (v.x * (at.x - from.x) + v.y * (at.y - from.y) <= 0) continue;\n",""),
('a way met flat',Lg,"lineAngle(v, sub(f.b, f.a)) < ctx.legalAngle || !armsSquare(ctx.index, g.at, v, ctx.legalAngle","!armsSquare(ctx.index, g.at, v, 0"),
('an end on the wall is led on',Lg,"  if (near.some((i) => F[i].kind !== 'way' && footOn(at, F[i].a, F[i].b).d2 <= LATTICE.attractCm * LATTICE.attractCm)) return null;\n",""),
]
for n,f,a,b in M:
    s=open(f).read()
    if s.count(a)!=1: print('NOT APPLIED',n,s.count(a)); continue
    open(f,'w').write(s.replace(a,b))
    try: r=subprocess.run('corepack pnpm exec vitest run packages/layout/test/growth/s5cd/close.test.ts',shell=True,cwd=F,capture_output=True,text=True,timeout=120).stdout
    finally: open(f,'w').write(s)
    m=re.search(r'Tests\s+(.*)',r); print(n,'|',m.group(1) if m else 'no result',flush=True)
