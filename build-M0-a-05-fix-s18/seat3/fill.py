import re,shutil
C='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain/'; T='/home/user/maps-architecture/plat/'
n=open(C+'NOTES-draft.md').read()
F={
'TINY':'0',
'CELLS':'`chain/an_census.py -t`: every seed, property and class of refusal compared, none higher on the tree, in both projects',
'LATER':'75 (and 4 in kernel-tiny, whose own one refused → committed case is 7507 fidelity 837)',
'FIFTH':"""the base's runs were recorded on 18 of the 32 seeds only (the counter was added when the first 14 were done), so the
  like-for-like figure is theirs: 101 runs, spend 533 157, worst chain 16 410 → 93 runs, spend 1 519 295, worst refused chain 75 765
  (**2.8 times**). The tree on all 32 seeds: 186 runs, 74 commits, spend 4 752 329, of it 3 365 977 in the 112 refusals; the gate
  route asked 735 times, kept 558 segments, spent 1 879 217, at most 147 354 on a segment (its cap is 262 144). ONE chain is 1 264 368 of the
  total — 5101 constructive 528, refused on both sides; the gate route itself spent 10 880 of it, the rest is the second fifth
  pass's other readings — and the next worst is 165 337. No line of the census ends E_WORK_LIMIT on either side. THE STATED MULTIPLE: all 186 runs cost 3.7 times S16's figure, the 112 refusals 2.6 times""",
'SOUND2':'0, 0, 0 (each family green with its certificate asked before every chain; 1 110 s, 771 s, 730 s)',
'LINE6':"""Every commit judged by both judges in one run (`chain/out/line6.*.jsonl`). The seven reader files at their defaults: base
130 179 commits judged, 1 878 with a merged group, 0 red by the old judge and by the new, no verdict changed (199 tests green); tree
130 625, 1 830, 0 and 0, none changed (202 green). The line's 130 070 / 1 883 is the same measure at another draw: PLAT_FUZZ_SEED is
unset at the defaults, so each run draws its own seed (base −660628738, tree 1081273057). bfuzz.test.ts at 1816164111 × 1 000:
the tree judges 7 088, 193 with a group, exactly one verdict changes — the line's case, red → [] —, 15 / 15 green; the base is red on that case
alone (14 / 15; it stops there, after 5 749).""",
'ROOTS':"""CITY fusion 1 (ee1e0f22…), fusion 3 (db72c0bf…), integrated 1 (be9e88bf…), integrated 4 (e9e96e0e…): base = tree, lanes
  and blocks too. The two seeds whose overlay now commits move, as they must: integrated 310 6731bca7… → b4cea2bd… (lanes 1 397 → 1 403,
  blocks 1 332 → 1 339), integrated 751 eb96478a… → 28e0891c… (lanes 1 392 both, blocks 1 346 → 1 340)""",
'BANDS':"""its printed refusals fall at every seed, 20261011 41 → 29, 1012 42 → 34, 1 26 → 17, 2 25 → 16,
  3 44 → 33, 4 38 → 28 (216 → 157 in all). Networks that commit rise at every seed of the random family and fall nowhere in the widened one. Four networks are refused at another check than on the base. In three the base's refusal of
  a chain hid the later one: seed 20261011's (10535, 5283, 11935), where corridorUnion commits now and bandUnion, which the base
  never reached, is refused N-45; seed 2's (13828, 13514, 12457) and seed 3's (15213, 12867, 4479), the item's OWN refusals (4 → 5 each; seed 2 stays within the
  test's cap, seed 3 does not: the table below). Seed 4's (15995, 1, 4613) keeps its two refusals with another N-45 text. FOR M0-a-09""",
'GATES':"""- `install --frozen-lockfile`, `lint` (its probe-red check with it) and `build`: exit 0 on the tree (`seat3/*.rc`), lint once more after the appends.
- NEAR at full strength (the folder, PLAT_FUZZ_RUNS unset; a mirror of the final sources): kernel 466 / 466 (its drawn seed
  −1175354251), kernel-tiny 466 / 466 (−486093795).
- THE UNDO ORACLE (PLAT_UNDO_ORACLE=1, seed 20261223) over the folder with the door's two tests: 479 / 479.
- THE SCAN TESTS (32 files at 1 000): 511 / 512. THE ONE RED IS THIS ROUND'S: M0-a-09's vertexcontact.test.ts 'draw 1525', the declared pin of a
  refusal that is gone. It is no source scan, but it stands in a file of that list, and the brief calls a red there that the round causes a failing line; LINE 4 (d) asks
  for such a test to be declared and never edited. The two rules meet here: FOR THE SESSION, the re-pin is rehearsed.
- RELATED@1000 (PLAT_FUZZ_SEED=20261223, 43 chunks, 551 files; the mirror byte for byte the tree's packages): 7 793 tests, 7 779
  passed, 1 skipped (kernel/test/tx/cost.test.ts's own), 13 failed, and one empty suite:
  - THIS ROUND'S, DECLARED above (4): hardening.test.ts, vertexcontact.test.ts, q133.test.ts ×2.
  - THE HEAD'S (8): Q152's six; Q210's range.test.ts; bench/test/site/summary.test.ts's canary — run on the base too: red there with the same digest, 4c9647bf… .
  - THE MIRROR'S (1): testkit/test/runner/constructive.test.ts asks for testkit's `dist`, which the mirror lacks; in the tree 154 / 154 green.
  - THE EMPTY SUITE: layout/test/enceinte/s5seeds.test.ts, "No test found in suite F-WALL's later rungs" (Q202's cases run at full strength only); the same on the base.
- Not run, as the brief has it: the whole suite; Mac-only legs (none is this round's).

A process note: the third seat ran one read-only `git status --short` before it had read the brief's rule against git; nothing was written by it.""",
}
for k,v in F.items():
    assert n.count(f'@@{k}@@')==1,k; n=n.replace(f'@@{k}@@',v)
assert '@@' not in n
a='Two build seats of one lane with the waiter between them (J758)'; assert a in n
n=n.replace(a,'Three build seats of one lane with the waiter between them (J758)')
c=open(C+'CHOICES-draft.md').read().strip('\n'); a='two build seats with the waiter between them'; assert a in c; c=c.replace(a,'three build seats with the waiter between them')
a='and its bfuzz.test.ts at seed 3 (a refusal of its own the base\'s hid).'; assert a in c
l=open(C+'CLEANROOM-draft.md').read().strip('\n')
a='two seats of one lane (Claude Code in a Claude Code cloud container'; assert a in l; l=l.replace(a,'three seats of one lane (Claude Code in a Claude Code cloud container')
a='the second seat model Opus 5.6'; assert a in l; l=l.replace(a,'the second and third seats model Opus 5.6')
assert '\n' not in c and '\n' not in l and c.startswith('| C-0530 ') and l.startswith('| L-0903 ')
N,H,R=T+'docs/build/checks/M0-a-05-notes.md',T+'docs/build/choices.md',T+'CLEAN-ROOM.md'
no,ho,ro=open(N).read(),open(H).read(),open(R).read()
assert 'Hardening round S18 (lane' not in no and '| C-0530 ' not in ho and '| L-0903 ' not in ro
assert ho.endswith('|\n') and no.endswith('\n')
rl=ro.split('\n'); i=[j for j,x in enumerate(rl) if x.startswith('| L-0902 ')][0]; assert rl[i+1]=='' and rl[i+2].startswith('## 2a'); rl.insert(i+1,l)
open(N,'w').write(no+'\n'+n.strip('\n')+'\n'); open(H,'w').write(ho+c+'\n'); open(R,'w').write('\n'.join(rl)); print('ok')
