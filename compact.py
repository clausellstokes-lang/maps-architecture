import sys,json,re
sys.argv=['x']; B='/home/user/maps-scratch/batch/'; sys.path.insert(0,B)
import report as R
out=[]
for n,t,k,c,a,b,h,q,p in R.TITLES:
    c=c.replace(R.RINGS,'Q293 drawn walls (C-0770)')
    c=c.replace(R.C50,'C-0650 (2) the course slides the gates')
    if n<=23:
        w=re.match(r'(.*?ha);',h).group(1); what=f"shore: {t} | D | {c} | {a} -> {b} | {w} | own seed"; pin='green; digest, no mutant; the old walls'+(' and no bounding river' if 'C-0800' in c else '')+' give the old digest back'
    else:
        what=f"{'shore' if n<32 else 'clear'}: {t} | {k} | {c} | {a} -> {b} | seeds {q}"
        p=re.sub(r'AssertionError: ','',p); p=re.sub(r"E_SELF_INTERSECT F-WALL: the trace to…","E_SELF_INTERSECT F-WALL…",p); pin=p
    out.append({'n':n,'done':True,'what':what,'pin_and_mutant':pin})
tests=[
 {'command':'vitest run shore.test.ts clear.test.ts (full strength, 3 runs; and PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154)','result':'57 of 57 green each time; about 20 s together (base: 47 red)'},
 {'command':'corepack pnpm lint','result':'exit 0'},{'command':'corepack pnpm build','result':'exit 0'},
 {'command':'corepack pnpm scan','result':'exit 0; 121 hits, 121 allowed, 0 unreviewed'},
 {'command':'near.sh plat near-build-1 3 test/siting test/enceinte (full strength, seed 952043932)','result':'exit 1 on known reds: 56 of 56 files, 761 passed, 57 failed, none in the two files. 54 stand on reds-j3d.txt; three do not (siting/bank.test.ts "flat CITY 1, 3, 7 and river CITY 1 to 5 and 8 ...", siting/selection.test.ts "no write to a field\'s T ..." and "it finds each planted write ..."): red on a copy of the base with the same words'},
 {'command':'mutants.py in two mirrors: 11 faults on shore, 6 on clear','result':'17 of 17 red; mutants-shore.tsv, mutants-clear.tsv'}]
files=['/home/user/maps-architecture/plat/'+f for f in ('packages/layout/test/siting/shore.test.ts','packages/layout/test/siting/clear.test.ts','docs/build/checks/M0-c-01-notes.md','docs/build/choices.md','CLEAN-ROOM.md')]
dev="""(1) A 47th title, not on the list, was red on the base at full strength (the property 'every slice of the item's small sites ... has t1's land', random seeds): on about 5 in 100 small-frame towns the nodes held near the plaza are more than t1's land, and the land is theirs (C-0602 (1), rounded.ts). Put right as kind L, exact: the greater of the two; C-1020. Entry 47. (2) No title is of kind F, but the seed search met a lawful town that S3 refuses: small river 4008 of seeds 1 to 5000, E_SELF_INTERSECT 'the trace crosses the core', first wall 1.26 ha. Written at once as /home/user/maps-scratch/batch/finding-F-1.md, marked as behind no title. (3) The first towns that had the old numbers (T lacks one or two nodes) stayed green with no ring kept clear at all, because the rounding holds most plaza nodes itself. So each town was taken as the first on which the rounding alone would leave a node out; the test asks for that first. (4) Cell 1918289972 became two titles (small river 2170 and 145): no town of 5000 shows both the S3 refusal and the river under the plaza. (5) Of the 11 fixed flat seeds 4 stay, 7 titles go (C-1022), as the brief asks. (6) The gate-2 pond title is now gate 0 inwards on small site 8: on none of 293 seeds do such ponds hold at three gates. (7) 'Committed there' is asked of both forms of the wall; shore.test.ts switches the course off by a module mock, as laid.test.ts does (C-1021). (8) Three titles green on the base were touched too (entries 48 to 50): the second deck-edge case spoke of 'the same gate', which no longer stood on a deck edge. (9) The brief names C-0601 to C-0604, C-0650, C-0800, C-0880 as the rounds; the main cause is the switch of the rings, Q293, whose switch has no choices row of its own that I found (nearest: C-0770 and ledger L-0994). Proved by giving the old walls by hand: the 18 dry digests come back, all 23 where also no river bounds the town. (10) reds-j3e.txt was not there at any look; the list held against is reds-j3d.txt. enceinte/bend.test.ts has another figure than on it (h 2598 for 2990), on the base too. (11) Index 72 (2973157694, green) is not red with the side gap at 0: the rounding holds its node; small flat 94 and two interface pins hold that rule. (12) The item's landed records were not touched; if they carry hashes of the two test files or the notes, they need the session's hand."""
rep={'edits':out,'tests':tests,'files_changed':files,'deviations':dev}
json.dump(rep,open(B+'build-report.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(rep,ensure_ascii=False))
