#!/usr/bin/env python3
"""patch-specs.py <HS|HX> [<file>] : lays what the managing seat ruled at the pause of 2026-12-26 (J922, J923) into a round's bound text, before its brief is rendered.

Run it once, on the child's own checked-out tree. It replaces exact words and stops where they are not found once; a second run says that it is done already."""
import json,sys
R='/home/user/maps-architecture/'; who=sys.argv[1].upper()
def put(o,k,a,b):
    if b in o[k]: return 0
    assert o[k].count(a)==1,(k,o[k].count(a),a[:60]); o[k]=o[k].replace(a,b); return 1
def add(o,k,b):
    if b in o[k]: return 0
    o[k]=o[k].rstrip()+' '+b; return 1
n=0
if who=='HS':
    p=sys.argv[2] if len(sys.argv)>2 else R+'workflows/lane-prompts/session-fix-cloud/specs.json'
    d=json.load(open(p,encoding='utf-8')); e={x['from']:x for x in d['rounds'] if x['id']=='M0-c-04'}
    s25,s23=e[25],e[23]
    n+=put(s25,'session',"S23's rulings stand: the floor of 0.1 ha for ground no road serves,","S23's rulings stand, but for the floor for ground no road serves: it stays at 0.5 ha as S23 built it (ruled 2026-12-26, J922),")
    A=next(l for l in s25['lines'] if l['line'].startswith('LINE 1 — THE BAR OF THE SECOND PASS')); D=next(l for l in s25['lines'] if l['line'].startswith('LINE D — '))
    n+=add(A,'required_change',"RULED AT THE PAUSE (2026-12-26, J922): THE LAND IS WEIGHED TOO. The first edge is weighed also where the stage laid on a larger edge has two lines: where the first edge has a shared line the town keeps it, by the words above; else of the two layings the one nearer to the land asked stands. No asking goes past the land of the whole town. S23's build found the need outside the census (its notes; resume/hs.md): the flat fixture forced to two walls at 220 of 900 ha, seed 1, holds 1.107 of its land, at 90 ha 1.325, at 60 ha 1.073, relief-60 13 with its own growth 1.074; in two of them the later wall takes more than the whole town was to have. PIN: the made towns at 220 and at 90 ha, red on this tree. What stays off by more than 3 % is named with its figure.")
    a=D['required_change']; i=a.index('(2) No piece over 0.1 ha outside the last wall that no road reaches') if '(2) No piece over 0.1 ha' in a else -1
    if i>=0:
        D['required_change']=a[:i]+"(2) STRUCK at the pause (2026-12-26, J922): the floor stays at 0.5 ha as S23 built it (`LEAST_UNSERVED_CM2`); no change of source. Relief-60 17's piece of 0.6 ha is named in the notes with its two parts. The 741 pieces between 0.1 and 0.5 ha are on the list of leftovers (docs/validation/m0-remaining-2026-12-22/leftovers.md)."; n+=1
    L5=next(l for l in s23['lines'] if '0.1 ha' in l['required_change'])
    n+=add(L5,'required_change',"RULED SINCE (2026-12-26, J922): the floor stands at 0.5 ha as built; wherever this line and its bar say 0.1 ha read 0.5 ha. The pieces between the two are on the list of leftovers and are no failing line.")
    json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1); open(p,'a',encoding='utf-8').write('\n')
elif who=='HX':
    p=sys.argv[2] if len(sys.argv)>2 else R+'docs/validation/river-line-2026-12-26/spec-M0-e-02-S7.json'
    d=json.load(open(p,encoding='utf-8'))
    n+=put(d,'session',"The closing check of this round is ONE with the item's next round S8.","This round has its own closing check: the item's next round S8 is on the list of leftovers (ruled 2026-12-26, J922) and is not built now.")
    json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1); open(p,'a',encoding='utf-8').write('\n')
else: sys.exit('HS or HX')
print(who,'places changed:',n,'(0 = done already)',p)
