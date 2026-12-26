p='/home/user/maps-architecture/docs/validation/m0-remaining-2026-12-22/leftovers.md'; t=open(p,encoding='utf-8').read()
def sub(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
sub("Q396, Q402, Q405,","Q396, Q405,")
sub("**To be looked at in the last check, not before:**","""**Accepted as they are, no fault:** Q384 (by a bounding river the later wall's edge lies at most 4.6 m deep in the water), Q402 (houses close against a wall that two stages share), Q403 (b).

**Every open row on the list, by number:** Q141, Q142, Q147, Q170 to Q172, Q192, Q193, Q196, Q207, Q208, Q221, Q225, Q237, Q238, Q245 (its pin alone), Q269, Q273, Q285, Q292, Q299, Q304, Q311, Q312, Q319, Q322, Q323, Q330, Q331, Q338, Q348, Q356, Q357, Q359, Q361, Q382, Q383, Q395, Q396, Q401, Q404, Q405, Q408 to Q412, Q414, Q415. The rows DEFERRED TO M1 (Q154 to Q169) stay deferred. Q224, Q252, Q253 and Q256 are choices rows or runs the record of M0 needs: they are done with it. Q296 goes with the renewed sample towns.
**Repaired on the integration tree, closed when the one change lands:** Q217, Q239, Q244, Q246, Q248, Q260, Q261, Q265, Q287, Q288, Q293, Q307, Q314, Q316 to Q318, Q321, Q325, Q339, Q342, Q343, Q345, Q349, Q352, Q355, Q364, Q367, Q368.

**To be looked at in the last check, not before:**""")
sub("## 4. How the count reads it","""## 4. Small debts of tests, tools and records (class 3) that no round carries

Done in passing where a round touches the file, or with the record of M0; none of them opens a round. What each means stands in the place it names.

* **At the end of the phase, with the record:** the sentences of section 4.5 (J833, J835); the refusals of the census sorted by the trio's 85 cases; M0-e-06's last round (Q258, Q278 (b), three comments of M0-c-03 S6, the sampling of loose rings); version 2 of the scan's deny list (Q225); the bench record `s22-rungs.json` made anew (N-s22-4: `ladderfuzz.test.ts` is red at full strength until then); the summary `M0-x-06.json` still says 996; the dry-run pin of M0-d-04; test_final.py run whole.
* **Notes and small corrections:** S9-c3 of M0-b-03's notes; Q204 (c) and (e); the README line in `docs/validation/spec-c02-s8-2026-12-22/`; the second half of the evidence on `wip/child-e04-districts` @ a5dc8c3d; `second-form.txt` of `spec-a06-s14`; a clean alleys.md; `refusal-census.md` lines 117 and 194; the wording of towns-relief-60 (N-191); a stale comment in test/insert/step3-5/lifecycle.test.ts; M0-c-02's N-175 to N-178.
* **Tests:** eight tests of growth/s5cd to restate (N-154, N-155, N-159); pins of the bridge fixture at seeds 22 and 3418200249 (N-201); the two scans of siting/selection (N-200); 'spans a river' of the level sets has no pin; the cell 1918289972 at S5 (Q190 (d)); the sharper clause of N-111; Q410, Q412; S13's two missing tests in the block cutter (C13, E10) come with S14; M108 of M0-c-03 S8.
* **Tools:** the exit code of near.sh (N-148); `tools/session/towns/{pieces-no-cut.py,trace-parts.py}` hold a scratch path; besides.py, bridgegate.py and watergates.py read over the last tree's towns; the refusal census of the kept land on other frames.
* **Names:** the six better names (`docs/validation/one-change-2026-12-26/design/names.md`), one script on the last tree.
* **Sentences of the design** that the last rounds change: M0-c-04 S17 (section 4.2 S5b), M0-c-01 S21 (section 13.2), M0-a-09 S28, M0-a-05 S24 (section 3.4), M0-a-06 S15 (six texts on its branch): each round's page or notes hold the words.

## 5. How the count reads it""")
open(p,'w',encoding='utf-8').write(t); print(len(t))
