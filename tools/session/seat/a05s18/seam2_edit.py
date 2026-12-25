"""The edits of session/a05s18-seam-2 in <tree>/plat/packages/kernel/test/arr/bands (each old text once)."""
import sys,subprocess
T=sys.argv[1]+'/plat/packages/kernel/test/arr/bands/'
subprocess.run(['python3','/home/user/maps-scratch/a05s18/rungs_make.py','write',T+'s22-rungs.json'],check=True,stdout=subprocess.DEVNULL)
def ed(f,pairs):
    s=open(T+f,encoding='utf-8').read()
    for a,b in pairs: assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(T+f,'w',encoding='utf-8').write(s)
ed('derived.test.ts',[("counts: [100, 79, 342, 1389, 192, 193]","counts: [100, 79, 343, 1394, 194, 195]")])
ed('ladder.test.ts',[
 ("readonly refused: readonly { readonly family: string; readonly index: number; readonly op: string;","readonly unswitched: readonly { readonly family: string; readonly index: number; readonly ops: readonly string[];"),
 ("the fixtures, the corpus, the run\\'s refused networks'","the fixtures, the corpus, the networks the construction refuses in the run'"),
 ("    for (const c of RUNGS.refused) net(built(c)(), `${c.family} ${String(c.index)}`);\n    // each of the run's refused networks refuses an operation unswitched too\n    expect(refused - before).toBeGreaterThanOrEqual(new Set(RUNGS.refused.map((c) => `${c.family} ${String(c.index)}`)).size);\n",
  "    expect(RUNGS.unswitched.length).toBeGreaterThan(0);\n    for (const c of RUNGS.unswitched) net(built(c)(), `${c.family} ${String(c.index)}`);\n    // each of them refuses an operation here too\n    expect(refused - before).toBeGreaterThanOrEqual(RUNGS.unswitched.length);\n"),
])
ed('ladderfuzz.test.ts',[
 ("//     faces of corridorUnion's commits with a difference piece that is NOT THIN; each count within its bound (rulings Q2:\n//     second-rung reads ≤ 9, operations ≤ 44, refused on both ≤ 4), the second rung reached.\n",
  "//     faces of corridorUnion's commits with a difference piece that is NOT THIN; each count within its bound (rulings Q2:\n//     second-rung reads ≤ 9, operations ≤ 44, refused on both ≤ 4), the second rung reached. The bounds are of S22's own run\n//     (9, 43, 4); since a chain that closed no route takes the gates (M0-a-05 S18) the same networks give 1, 1 and 0.\n"),
 ("    expect([second, operations, both]).toEqual([9, 43, 4]);","    expect([second, operations, both]).toEqual([1, 1, 0]);"),
 ("    expect([RUN.mixed.length, RUN.thick.length]).toEqual([46, 20]);","    expect([RUN.mixed.length, RUN.thick.length]).toEqual([3, 20]);"),
 ("    const first = RUN.mixed.find((m) => m.family === 'main' && m.read === 1 && m.commit === 2) as FaceRow & { readonly input: Parameters<typeof network>[0] };","    const first = RUN.mixed.find((m) => m.family === 'widened' && m.read === 1 && m.commit === 2) as FaceRow & { readonly input: Parameters<typeof wideNetwork>[0] };"),
 ("      ladderNetwork(() => network(first.input), first.input, first.index, acc);","      ladderNetwork(() => wideNetwork(first.input), first.input, first.index, acc);"),
 ("    expect(moved.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 30, 2, 1], [1, 0, 0, 0], [3, 30, 2, 1]]);","    expect(moved.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 30, 2, 1], [1, 51.62, 2, 2], [2, 0, 0, 0]]);"),
 ("    // face by face; the second is covered whole — no block on either rung, so nothing to move\n    expect(plain.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 0, 0, 0], [1, 0, 0, 0], [3, 3, 1, 0]]);",
  "    // face by face; the third is covered whole — no block on either rung, so nothing to move\n    expect(plain.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 0.73, 1, 0], [1, 72.01, 1, 0], [2, 0, 0, 0]]);"),
])
print('edited')
