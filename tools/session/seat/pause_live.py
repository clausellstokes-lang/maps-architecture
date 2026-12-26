"""pause_live.py [write]: live.json at the pause: where each child stands, what was ruled for it, its class under the finish line"""
import json,sys,subprocess,re
R='/home/user/maps-architecture/'; P=R+'workflows/lane-prompts/session-seats/children/live.json'
raw=open(P,encoding='utf-8').read(); d=json.loads(raw)
tip=lambda b: subprocess.run(['git','-C',R,'rev-parse','--short=9','origin/'+b],capture_output=True,text=True).stdout.strip()
A={
'GN':dict(cls=1,round='M0-a-05 S22 built and checked: two missing tests, which the seat lays and lands itself; NO SESSION NEEDED',base='247536de28c70c35e939abe61aabef669c09c98b (S21, landed)',
 text="GNSTATE landing: `bash landgo.sh child-a05s21 247536de28c70c35e939abe61aabef669c09c98b M0-a-05 s22 M0-a-05,build-M0-a-05-notes,check-M0-a-05-s22` (the notes record owns four paths: look into the standing one). It cures Q346, for which the design branch and main wait. The build as it landed on its branch is pinned as wip/child-a05s22-build @ 34a921dd7 (wip/child-a05s21-build is S21's)."),
'GP':dict(cls=1,round="M0-b-03 S13 (the block cutter's switch) built (ec282daf6); its closing check without a verdict",base='30a9fa0433003593aefe5653adaa7223f3ee3cef (M0-s-02 S2 with its PASS)',
 text="M0-b-03 S13: its check lacks 37 of 69 foreign jobs at 10 runs and the verdict. RULED: LINE 7's 5 % (5.59 on this tree) is read on M0-b-03 S14's tree, whose order brings it to 3.3 %: no failing line here; mutants C13 and E10 alive are missing tests, noted, laid with S14; the piece 155.5 cm off its finished face (relief-60 4) is named with its block and goes to M0-a-09 S28, whose bar is 73.5 cm."),
'GX':dict(cls=1,round='M0-e-04 S9 landed (27f5babf1, joined with L-1223); S10 in its last runs; one check over both',base='bd8386643b2285f2430ca7e1fd2539eec8fc2104 (wip/wall-joined-3)',
 text="M0-e-04 S10: source, tests and 34 mutants final; left: four of six near parts, growth and infill at 10 runs, the census (116 of 583 towns), the drafts laid, records, LANDED, then ONE check over S9 and S10. S9 is joined already; the list in growth/s5ab/towns-case.ts is emptied there."),
'HE':dict(cls=1,launch='workflows/lane-prompts/session-seats/children/launches/he-s18.md',round='M0-c-04 S18 (three lines, one leg) tried, not bound',base='bd6f6f764ac725f692a22eecea6288acb45c53a8 (wip/chain-base-1)',
 text="M0-c-04 S18: the patch applies on the base; 41 of 107 towns laid there. RULED on its two questions: (1) Q403 (c): the reach is measured STRAIGHT from the gate to where the road leaves the map, less 100 m, as the patch does; (2) the round may own `ribbonField` in growth/boundary.ts. Reds of the base, partial: docs/validation/ribbon-switch-2026-12-25/reds-s17s23.txt. Text and count to the seat, then BOUND."),
'HG':dict(cls=1,round='M0-c-04 S17 landed on its branch (159470424, pinned wip/child-c04s17-build); its closing check has not run',base='260b53dd8926b94230e71494ab5ae3fd2fda1691 (wip/j3-ahead)',
 text="M0-c-04 S17: left: the closing check and beside it the scan tests at 1 000, growth/s5ab at full strength, the 168 towns once more on the final source (owed: the builder's figures were taken a few lines earlier). Its source equals the one in wip/chain-base-1 to the byte."),
'HH':dict(cls=2,round='M0-a-06 S15 built on its final source, last runs and check left',base='822fe7276e3c89adc5c83ecde7674b57c923cce4 (the working line)',
 text="M0-a-06 S15: left: the second chain (about 130 minutes on four processors), notes, records, check. RULED: the LOAN of M0-a-05's test/insert/step3-5/ownPoint.fuzz.test.ts with E/ownPoint.patch is granted, the closing check judges whether the test's oracle or the source is right; rows L-1265, L-1272, C-0741 become L-1640, L-1641, C-0980. M0-a-07 S6 is ON THE LIST (J922): do not start it."),
'HI':dict(cls=2,round='M0-c-03 S8 joined; its closing check lacks 50 of 65 mutants and the verdict',base='1caf2109d13643d5de8f9ae11b98633d90956a76 (integration tree with S15)',
 text="M0-c-03 S8: mutants from M116 on, then the verdict. RULED: the builder's one read-only `git status` (row L-1680) is told and has no consequence; M108 alive is a missing test unless the seat shows a wrong result."),
'HM':dict(cls=2,round='M0-e-03 S6 landed (07338001c, joined); its closing check lacks the last 2 700 rivers and the verdict',base='bd8386643b2285f2430ca7e1fd2539eec8fc2104 (wip/wall-joined-3)',
 text="M0-e-03 S6: about 40 minutes of runs, then the verdict. RULED: S9 is ON THE LIST (J922): bound, not built, its text and prototype stay on the branch; `flowTo` of the plain mouths stays a note."),
'HN':dict(cls=1,round='M0-c-05 S11 landed (572fb75dc, joined with L-1221), unchecked; S12 tried on 425 towns, not bound',base='bd6f6f764ac725f692a22eecea6288acb45c53a8 (wip/chain-base-1)',
 text="M0-c-05 S12: left: the count on wip/chain-base-1 (19 of 425 towns), the addendum, the text held against the code; then it binds itself, builds, ONE check over S11 and S12. RULED: both missed bars are accepted: 7 of 883 runs keep a face above twice the top because no road stands on its outline (to M0-c-01 S25 LINE 4), 16 faces outside the last wall that a main road touches (Q389's row). The three made areas that lose a stage are on the list (Q395). locator.test.ts: the code is led through one locator where nothing moves by it, else the test names both."),
'HO':dict(cls=1,round='M0-c-01 S21 built, not landed; S25 has its counts',base='eb6b5101b8344358af6841219415a3b21c9278ca (wip/wall-joined-3)',
 text="M0-c-01 S21: left: 20 of 37 parts of the six folders, notes, record, LANDED, check. JUDGED: its red in enceinte/bend.test.ts (river 2, 900 ha, 45 walled) is a lawful move: laid and drawn on the newest tree (wip/kernel-ahead-1) the town is whole, no fault; the second wall is an added part in the north-west with two main gates and shares the first wall's line; S21's notes list it, the new value is the seat's at the join. S25 IS CUT DOWN (J922): LINE 3 (every deck: allthread.ts, one line in slice.ts, counted) and LINE 4 (far banks without a road, with the seven runs of M0-c-05 S12); LINES 1 and 2 and Q415 are on the list. The seat reads S25's text before it is bound. S21 is joined only behind M0-c-02 S20."),
'HP':dict(cls=2,round='M0-c-02 S20 half built',base='eb6b5101b8344358af6841219415a3b21c9278ca (wip/wall-joined-3)',
 text="M0-c-02 S20: source of seven lines and eight test files stand; left: 46 of 68 mutants, 212 of 342 towns, notes, rows, four folders, one scan hit in touch.test.ts:66, record. RULED: S22 is ON THE LIST (J922), so S20 runs WITH its own closing check (no buildOnly). Its LINE 7 has to stand on the integration tree before M0-c-01 S21."),
'HQ':dict(cls=1,round='the fault sheet: 300 whole towns three times over, compared; the last check waits for the last tree',base='',
 text="First the three-way comparison with the rows of HYBRANCH (wip/whole-ahead-5). Then THE LAST CHECK (J922), when the seat names the tree: 300 towns S1 to S8 on seeds no round was tuned on. Its seven questions are ruled: 1 yes (M0-c-03 S13); 2 yes, the length, in rows and groups too (M0-b-03 S14); 3 a street or back lane within 200 m serves a part, 13n's rest is no fault; 4 no line (Q402); 5 yes, top and floor together (Q388); 6 no, a cart road may wind (Q401, on the list); 7 wanted (J865). Classes by the finish line."),
'HR':dict(cls=2,round='M0-a-05 S24 half built on 34a921dd7',base='34a921dd7a05410a1746774deccf5edfffc2464d (wip/child-a05s22-build)',
 text="M0-a-05 S24: the four lines' sources and two test files compile, the new tests were not seen green; left: certificate.test.ts, the test of the 79, mutants, lint, scan, notes, records, check. Its two lines for M0-a-06 and the sentence of section 3.4 are laid with it by the seat."),
'HS':dict(cls=1,round='M0-c-04 S23 landed on its branch (be20ca903, pinned wip/child-c04s23-build), unchecked; S25 bound, not started; one check over both',base='eb6b5101b8344358af6841219415a3b21c9278ca (wip/wall-joined-3, with S20)',
 text="M0-c-04 S25 builds on its own branch's tree. RULED on its three points: (1) LINE A takes in the land: the first edge is weighed also where two lines stand on a larger one, and no asking goes past the town's land; (2) base-water-gate-mend.diff (pipeline/base.ts) with bend.test.ts's new values is the seat's seam at S23's join; (3) the floor stays at 0.5 ha: LINE D is checks-mend.diff alone, 0.1 ha is on the list. S23's source equals the one in wip/chain-base-1 to the byte."),
'HT':dict(cls=1,round='M0-b-03 S14 (no block longer than 160 m) half built',base='ec282daf6b7fb3b042a51cb602062e4981f9ab55 (wip/child-b03s13, S13 as built)',
 text="M0-b-03 S14: sources, pins, 56 mutants and forty towns done; left: the rest of the near tests, the seconds, notes, records, LANDED, check. RULED: the 8 s are read one town at a time on an idle machine; a town above is named, the round does not wait for it; the five lanes of flat 9 and relief-60 4 are explained in the notes. S13's two missing tests (C13, E10) come with it."),
'HU':dict(cls=2,round='M0-a-09 S23 built in seven lines, not landed; S28 and M0-a-08 S9 accepted, not bound',base='a97cd8a534986fd7911019a7ebda0d60693e5923 (the working line)',
 text="M0-a-09 S23: 80 of 93 gate parts (about 75 minutes), rows 283 and 284, records, check. RULED: the six figures of kernel-boundary.allow.json are laid by the seat at the landing. S28 with M0-a-08 S9: once S23 has landed they are bound and built on wip/kernel-ahead-1 @ c1afd3380 (S22, S23 as built, the cutter's switch); seam S6 once at 10 000 first."),
'HV':dict(cls=1,round='M0-c-03 S12 built, not landed; M0-c-04 S8 tried, not bound',base='73647546b (S12: wip/road-ends-base); S8: bd6f6f764 (wip/chain-base-1)',
 text="M0-c-03 S12: left: two near parts, the neighbours' folders, notes, rows, gates, record, check. M0-c-04 S8: LINES 1 to 4 as they stand (LINE 1 with point 3 of review-2.md); LINE 5 goes in only if its mended form holds at the first try, else it is on the list. S31 (speed) is ON THE LIST (J922), so S8 has a check of its own. S12 is joined only with M0-c-04 S17."),
'HW':dict(cls=1,round='M0-c-03 S13 tried on 300 towns, not bound',base='bd6f6f764ac725f692a22eecea6288acb45c53a8 (wip/chain-base-1)',
 text="M0-c-03 S13: left: the count on wip/chain-base-1 (147 of 300 base towns, three with the prototype), near tests, the text's figures, the second reader; then the seat reads and binds it. S15 (two roads that part under 30 degrees) is ON THE LIST (J922). Two pictures for the owner lie in its folder (third form, old base)."),
'HX':dict(cls=1,round='M0-e-02 S7 half built',base='74d1cbdc4ca5b90e1c4cd25bdf758da1ca64fcd8 (wip/wall-joined-3)',
 text="M0-e-02 S7: FIRST the three type errors (`rung`); then 39 of 92 whole towns, near, gates, notes, rows, record. RULED: S8 is ON THE LIST (J922), so S7 runs WITH its own closing check (no buildOnly)."),
}
for e in d['children']:
    l=e['letter']
    if e.get('state') or l not in A: continue
    a=A[l]; h=tip(e['branch']); page=f"resume/{l.lower()}.md"
    e['round']=a['round']; e['class']=a['cls']; 
    if a['base']: e['base']=a['base']
    if a.get('launch'): e['launch']=a['launch']
    e['paused']=h
    e['again']=f"PAUSED @ {h}; {page}. "+a['text']
missing=[l for l in A if not any(e['letter']==l and not e.get('state') for e in d['children'])]; assert not missing,missing
HY='wip/run-whole-5'
for e in d['children']:
    if e['letter']=='HQ' and not e.get('state'): e['again']=e['again'].replace('HYBRANCH',HY+' @ '+tip(HY))
    if e['letter']=='GN' and not e.get('state'): e['again']=e['again'].replace('GNSTATE',open('/home/user/maps-scratch/gnstate.txt',encoding='utf-8').read().strip())
if not any(r.get('name')=='HY' for r in d['runs']):
    d['runs'].append({'name':'HY','session':'session_01FE9mEtUN5Kf1uVfAFLsnAX','what':'the 300 towns S1 to S8 on wip/whole-ahead-5, sheet and table on wip/run-whole-5 (launches/hy.md)','state':open('/home/user/maps-scratch/hystate.txt',encoding='utf-8').read().strip()})
for e in d['children']:
    if not e.get('state'):
        assert re.match(r'[0-9a-f]{9,40}',e['base']) or e['letter']=='HQ',(e['letter'],e['base']); print(e['letter'],e['class'],e['paused'],len(e['again']))
if sys.argv[-1]=='write':
    open(P,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')); print('written')
