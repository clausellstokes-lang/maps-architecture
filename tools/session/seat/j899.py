import sys,re
R='/home/user/maps-architecture/'; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J899 | **WHAT STANDS OUTSIDE THE LAST WALL IS BOUND, AND THE NUMBERS OF THE NEXT ROUNDS ARE LAID.** **(1)** M0-c-04 S15 is entry 250, four lines after a trial on thirty towns and a fresh reader's thirteen findings (docs/validation/spec-river-towns-2026-12-23/P/): the gates share the land outside unevenly; a suburb ends 600 to 1 200 m from its gate, by its rank; a few rows stand along the wall (0.08 of that land at the most); two to eight loose groups stand on the roads or on lanes of their own (0.15 at the most). These lengths, counts and shares are our own choice, not history. **(2)** The one line that needs the river's rounds as well, the bridge's road among the first two that share the land, is taken out and stands in a joining round of its own (M0-c-04 S20, held), so that the suburbs and the river are built side by side and neither waits. **(3)** M0-e-04 S8 (entry 249) reads the groups' rings: a main road parts a group into two districts, a lane none. **(4)** Ten cells of walls.json and the words of two registry rows are laid on the wall group's second base: `wip/wall-joined-2c` @ 54670054e (lane session/wall-group-9), the base of the river's rounds. **(5)** LINE 5 of M0-a-05 S22 is built in its wider form (any standing vertex within 26 cm of an end, the rule §3.6 step 2 gives every other pass); two chains of S18's registers, integrated-751 and flat-8, are declared committed to refused, for both ended beside the vertex they belong on. **(6)** Q357 counted: of 753 240 lines laid in thirty whole towns one leaves a corner on its other side, in a trial copy and not on a map; class 2, no cure now. **(7)** Until 1 January tokens are scarce and hours are not: one builder a chain of rounds, one after another; no second session where a join would be paid for twice | The owner's words of 25 December on suburbs, uneven patches and a quarter outside; J870's order (what is seen on every map first); two readers of the gate route found that the exact form of LINE 5 leaves 8 of 32 ends 60 to 69 cm beside their vertex and the wider form none | Say which number of (1) to change (all are cells of walls.json), or that the gate route may keep an end beside a vertex |")
k=max(i for i,l in enumerate(L) if l.startswith('| J898 |')); assert row.count(' | ')==L[k].rstrip().count(' | '),(row.count(' | '),L[k].rstrip().count(' | ')); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read()
t=one(t,'2026-12-25 20:00Z (J898)','2026-12-25 20:15Z (J899)')
t=one(t,"ON J2: child GX builds M0-c-04 S10 (entry 248), then M0-e-04 S8 (entry 249), BUILDONLY each, then S15; the closing check of each goes to a session of its own (CHECKONLY, fable). Child GY binds and builds M0-c-01 S18, M0-c-04 S14 and S16","ON J2: child GX builds M0-c-04 S10 (entry 248), then M0-e-04 S8 (entry 249), BUILDONLY each, then M0-c-04 S15 (entry 250) on a base this seat makes of GX's two legs, GZ's round and the cells of `wip/wall-joined-2c`; the closing check of each goes to a session of its own (CHECKONLY, fable). ON J2 WITH THE CELLS (`wip/wall-joined-2c` @ 54670054e: ten cells of walls.json, two registry texts, L-1204; laid on another tree with tools/session/seat/cells3): child GY binds and builds M0-c-01 S18, M0-c-04 S14 and S16")
t=one(t,"Child FR has folded S15 into one order of five lines; one more reader, then this seat binds it.","What needs both the river's rounds and S15 is a round of its own, M0-c-04 S20 (docs/validation/ribbon-switch-2026-12-25/round-c04-s20.json, a draft, held).")
OUT.append((p,t))
p=R+'docs/M0-FIX-QUEUE.md'; t=open(p,encoding='utf-8').read(); L=t.split('\n')
def state(q,s):
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(k)==1,q; r=L[k[0]].rstrip(); assert r.endswith('|'); L[k[0]]=r[:-1].rstrip()+' '+s+' |'
state('Q314',"STATE 2026-12-25 (J899): the rows and the loose groups are LINES 3 and 4 of M0-c-04 S15, bound as entry 250 (child GX, after M0-e-04 S8).")
state('Q342',"STATE 2026-12-25 (J899): LINE 4 of M0-c-04 S15, bound as entry 250.")
state('Q343',"STATE 2026-12-25 (J899): the share is drawn over [0.25, 0.45] on the wall group's trees; S15 (entry 250) shares it out, a suburb's reach capped.")
state('Q346',"STATE 2026-12-25 (J899): LINE 5 in its wider form, integrated-751 and flat-8 declared committed to refused.")
OUT.append((p,'\n'.join(L)))
print('dry: all texts found',row.count(' | '))
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
