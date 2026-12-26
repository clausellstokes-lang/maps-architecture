"""lay.py <worktree> : the cells the rounds after the wall group's second common base read (lane session/wall-group-9, row L-1204):
gateLaw's ten cells for the land outside and the rivers, the registry's words for two concerns; nothing on the tree reads the new ones"""
import datetime,hashlib,json,subprocess,sys
W=sys.argv[1].rstrip('/')+'/'; now=datetime.datetime.now(datetime.timezone.utc)
def sub(p,pairs):
    s=open(W+p,encoding='utf-8').read()
    for a,b in pairs: assert s.count(a)==1,(p,s.count(a),a[:80]); s=s.replace(a,b)
    open(W+p,'w',encoding='utf-8').write(s)
RINGS=("three uniforms once, always all and in this order: the first says one ring or two, the second how much the enclosed land grew between them, the third what share of the whole stands outside the last; none reads the size",
 "five uniforms once, always all and in this order: the first says one ring or two, the second how much the enclosed land grew between them, the third what share of the whole stands outside the last, the fourth how broad a barrier the rings still cross, the fifth whether land is to lie between two rings that end at one such barrier; none reads the size")
WEIGHT=("where the stage's land lies along the enclosure too","where the stage's land lies along the enclosure too; then 632 at once, eight the root's and 26 for each of 24 places in a fixed order: where some of that land lies apart from the rest")
for p in ('plat/packages/kernel/src/registry/concerns.json','docs/ARCHITECTURE.md'): sub(p,[RINGS,WEIGHT])
P='plat/packages/tables/data/walls.json'
sub(P,[('"outsideLeastHa": {"value": 1, ','"outsideLeastHa": {"value": 3, '),('"lotsShare": {"value": 0.12, ','"lotsShare": {"value": 0.08, ')])
s=open(W+P,encoding='utf-8').read(); L=s.split('\n'); k=next(i for i,l in enumerate(L) if '"joinM"' in l); last=not L[k].rstrip().endswith(','); L[k]=L[k].rstrip().rstrip(',')+','
T='docs/validation/spec-river-towns-2026-12-23/P'; V='docs/validation/walls-at-rivers-2026-12-25'
new=[('suburbReachM','[600, 1200]','m',f"least and greatest reach of a suburb, by the root of its part; tried on ten towns ({T}/cap)"),
     ('looseEveryHa','13.5','ha',f"one loose group outside for each so many hectares asked there, within looseCount; tried on thirty towns ({T})"),
     ('looseCount','[2, 8]','count',f"the fewest and the most loose groups a town asks for ({T})"),
     ('looseSizeHa','[0.4, 2]','ha',f"a small group's land, one number a group in this range ({T})"),
     ('looseLargeHa','[3, 5]','ha',f"a large group's land, one number a group in this range ({T})"),
     ('looseLargeShare','0.1','share',f"large groups, as a part of all ({T})"),
     ('looseGapM','[60, 250]','m',f"open ground between a group and what stands before it, one number a group in this range ({T})"),
     ('looseShare','0.15','share',f"bound on all groups' summed area over that stage's asked land ({T})"),
     ('wallsApartM','150','m',"two walls stand a neighbourhood apart or share one line: four rows of houses, two streets, both walls' strips (docs/PROGRESS.md J897)"),
     ('riverLimitM','[15, 40]','m',f"up to this width a wall crosses a river, one number a town in this range; read from old towns on rivers ({V}/README.md)")]
rows=['      "%s": {"value": %s, "unit": "%s", "provenance": "own", "calibratable": false, "note": "%s"}'%c for c in new]
L[k+1:k+1]=[x+(',' if i<len(rows)-1 or not last else '') for i,x in enumerate(rows)]; s='\n'.join(L); d=json.loads(s); open(W+P,'w',encoding='utf-8').write(s)
g=W+'plat/packages/tables/test/data/golden.json'; t=open(g,encoding='utf-8').read(); G=json.loads(t); old=G['walls.json']['sha256']; assert t.count(old)==1; h=hashlib.sha256(open(W+P,'rb').read()).hexdigest(); open(g,'w',encoding='utf-8').write(t.replace(old,h))
q=W+'plat/CLEAN-ROOM.md'; L=open(q,encoding='utf-8').read().split('\n'); assert not any(l.startswith('| L-1204 ') for l in L); k=max(i for i,l in enumerate(L) if l.startswith(('| L-1202 ','| L-1203 ')))
row=("| L-1204 | session/wall-group-9 (the managing session; Claude Code) | "+now.strftime('%Y-%m-%d')+" | THE CELLS OF THE NEXT ROUNDS (ledger rows J896, J897, J898; queue rows Q314, Q339, Q341 to Q343); nothing on this tree reads the new ones. tables/data/walls.json, row `gateLaw`: `outsideLeastHa` 1 to 3, `lotsShare` 0.12 to 0.08; new `suburbReachM`, `looseEveryHa`, `looseCount`, `looseSizeHa`, `looseLargeHa`, `looseLargeShare`, `looseGapM`, `looseShare` (M0-c-04 S15), `wallsApartM` and `riverLimitM` (M0-c-01 S18, M0-c-04 S14 and S16), each our own number; the registry's words for `stages.rings` (five uniforms) and `growth.weight` (a third block of 632), no id moved; the file's hash in the tables' golden list; two words more in the scan's standing entry for the registry's column "
"| docs/validation/spec-river-towns-2026-12-23/P, docs/validation/walls-at-rivers-2026-12-25/README.md, this session's own measurements | no external code |")
assert row.count(' | ')==5,row.count(' | '); L.insert(k+1,row); open(q,'w',encoding='utf-8').write('\n'.join(L))
g=W+'docs/lane-events.log'; s=open(g,encoding='utf-8').read(); open(g,'w',encoding='utf-8').write(s.rstrip('\n')+'\n'+now.strftime('%Y-%m-%d %H:%M')+" session/wall-group-9 LANDED plat/packages/{kernel/src/registry/concerns.json,tables/data/walls.json,tables/test/data/golden.json,testkit/baselines/denylist-allow.json} (ten new cells and two changed ones for the land outside the walls and the rivers) plat/CLEAN-ROOM.md (L-1204) plat/docs/build/landed/{M0-d-01,M0-k-07,M0-s-02}.json\n")
print(subprocess.run(['python3','tools/bundle_architecture.py'],cwd=W,capture_output=True,text=True).stdout[-160:]); print('laid')
