S='/home/user/maps-scratch/waves/build-M0-b-03-s10/notes.md'
N='/home/user/maps-architecture/plat/docs/build/checks/M0-b-03-notes.md'
t=open(S).read()
def r(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
r("'a shore, the north street: [true, true]' | M1ARIVER |","'a shore, the north street: [true, true]' | survives, integrated with a river 1 to 12 too: at none of its 46 ends on a line of level 0 does that line decide the state (each is compared with the kernel's) |")
r("| M8 | a split edge's end read as it is now, not as it was | KILLED | not run |","| M8 | a split edge's end read as it is now, not as it was | KILLED | survives: no lane of S8 there has both ends on one edge in that order |")
r("| M12 | the arena's junction gains an arm | KILLED | not run |","| M12 | the arena's junction gains an arm | KILLED | KILLED |")
r("| M13 | the planned spine asked last | KILLED | not run |","| M13 | the planned spine asked last | KILLED | KILLED |")
r("| M14 | a way of level 0 without a width a line | KILLED | not run |","| M14 | a way of level 0 without a width a line | KILLED | survives: no town has a way of level 0 |")
r("The towns column is integrated 1 to 4 where nothing else stands.","The towns column is integrated 1 to 4 where nothing else stands. 17 of 17 are killed on the hand town; the four faults the towns let\nthrough are of shapes they do not hold.")
r("**Gates.** GATES","""**Gates** (linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; three workers; PLAT_FUZZ_SEED 2026122310; a
container restart between them, the logs kept). `install --frozen-lockfile`, `lint` (probe-red ok) and `build` exit 0 on the final
sources. NEAR at full strength (the item's two folders, `test/infill/plan`, `bench/test/plan-first`): 30 files, 246 / 246, exit 0;
`town.ts` was saved while its first file ran, so integrated with a river and the hand town were run again on the final source:
exit 0, the same counts. RELATED at 1000 over the two sources: 5 files (the new ones alone reach them), 60 / 60, exit 0. The tests under
`test/infill` that read sources from disk, at 1000: 5 files, 28 / 28, exit 0. SCANLINE""")
open(S.replace('notes.md','notes.final.md'),'w').write(t)
b=open(N).read(); assert 'Hardening round S10' not in b
open(N,'w').write(b.rstrip('\n')+'\n'+t if t.startswith('\n') else b.rstrip('\n')+'\n\n'+t)
