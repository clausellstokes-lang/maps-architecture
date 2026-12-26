"""the gates' weights and the rows along the wall: concern 95 and six cells, in the dark (seams-7 of docs/validation/read-wall-switch-2026-12-23 with J889's four cells)"""
import datetime,hashlib,json,re,subprocess
R='/home/user/maps-architecture/'; now=datetime.datetime.now(datetime.timezone.utc)
assert subprocess.run(['git','status','--porcelain'],cwd=R,capture_output=True,text=True).stdout=='','tree not clean'
r=subprocess.run(['git','apply','--3way','--index','docs/validation/read-wall-switch-2026-12-23/seams-7.diff'],cwd=R,capture_output=True,text=True); print(r.stderr[-900:]); assert r.returncode==0
def sub(p,pairs):
    s=open(R+p,encoding='utf-8').read()
    for a,b in pairs: assert s.count(a)==1,(p,s.count(a),a[:80]); s=s.replace(a,b)
    open(R+p,'w',encoding='utf-8').write(s)
OLD="one uniform of the root, then 64 more at once, course i reading number i, so that one course more moves no other's number"
NEW="65 uniforms at once, the first the root's and number i course i's, so that one course more moves no other's number; then 193 at once, the first the root's and three for each stretch between two of those courses: where the stage's land lies along the enclosure too"
for p in('plat/packages/kernel/src/registry/concerns.json','docs/ARCHITECTURE.md'): sub(p,[(OLD,NEW)])
W='plat/packages/tables/data/walls.json'; s=open(R+W,encoding='utf-8').read(); L=s.split('\n'); k=next(i for i,l in enumerate(L) if '"outsideLeastHa"' in l); last=not L[k].rstrip().endswith(','); L[k]=L[k].rstrip().rstrip(',')+','
src='tried on thirty towns (docs/validation/spec-river-towns-2026-12-23/L)'
new=[('lotsChance','[0.1, 0.6]','share',f"the chance that a stretch of the last wall between two gates has a row of plots before it, one number a town in this range; {src}"),
     ('lotsLengthM','[60, 400]','m',f"how long such a row runs along the wall, one number a row in this range; {src}"),
     ('lotsDepthM','[30, 45]','m',f"how deep it is, one number a row in this range; {src}"),
     ('lotsShare','0.12','share',f"the most of the land outside that all such rows of a town take together; {src}")]
rows=['      "%s": {"value": %s, "unit": "%s", "provenance": "own", "calibratable": false, "note": "%s"}'%c for c in new]
L[k+1:k+1]=[x+(',' if i<len(rows)-1 or not last else '') for i,x in enumerate(rows)]; s='\n'.join(L); d=json.loads(s); open(R+W,'w',encoding='utf-8').write(s)
g=R+'plat/packages/tables/test/data/golden.json'; t=open(g,encoding='utf-8').read(); G=json.loads(t); old=G['walls.json']['sha256']; assert t.count(old)==1; h=hashlib.sha256(open(R+W,'rb').read()).hexdigest(); open(g,'w',encoding='utf-8').write(t.replace(old,h))
q=R+'plat/CLEAN-ROOM.md'; L=open(q,encoding='utf-8').read().split('\n'); k=max(i for i,l in enumerate(L) if l.startswith('| L-0')); assert L[k].startswith('| L-0998 '),L[k][:20]
row=("| L-0999 | session/gate-weights-1 (the managing session; Claude Opus 5.6, Claude Code) | "+now.strftime('%Y-%m-%d')+" | WHAT THE HOUSES OUTSIDE THE LAST WALL WILL READ, IN THE DARK (queue rows Q307, Q314; ledger rows J881, J889), written by a reader seat of the session and laid by the session; nothing reads it yet, so no map moves. (1) One concern, `growth.weight` (95, read by S5; its text names no town, for the kernel's own lint): 65 uniforms at once for the weights of the roads that leave the last wall, then 193 at once for the rows of plots along it; the registry's version is 3, its snapshot and ids.ts follow. (2) tables/data/walls.json, row `gateLaw`, six cells: `outsideFall` [0.4, 0.75] and `outsideLeastHa` 1 (the part of one gate road against the next larger one's, and the least part), `lotsChance` [0.1, 0.6], `lotsLengthM` [60, 400], `lotsDepthM` [30, 45] and `lotsShare` 0.12 (the rows along the wall): own values, not calibratable; the version stays 1, the golden hash is pinned again. (3) The scan's allow entry for the registry's texts gains their new words. "
"| docs/validation/read-wall-switch-2026-12-23/ (seams-7.diff), docs/validation/spec-river-towns-2026-12-23/K and L, docs/validation/outside-the-walls-2026-12-23/, this session's own measurements and its study of public books and papers | no external code |")
prev=L[k].rstrip(); assert row.count(' | ')==5,row.count(' | '); L.insert(k+1,row); open(q,'w',encoding='utf-8').write('\n'.join(L))
g=R+'docs/lane-events.log'; s=open(g,encoding='utf-8').read(); open(g,'w',encoding='utf-8').write(s.rstrip('\n')+'\n'+now.strftime('%Y-%m-%d %H:%M')+" session/gate-weights-1 LANDED plat/packages/{kernel/src/registry,kernel/test/rng,tables/data/walls.json,tables/test/data/golden.json,testkit/baselines/denylist-allow.json} (one concern and six cells for the houses outside the last wall, in the dark) plat/CLEAN-ROOM.md (L-0999) plat/docs/build/landed/{M0-d-01,M0-k-07,M0-s-02}.json\n")
print(subprocess.run(['python3','tools/bundle_architecture.py'],cwd=R,capture_output=True,text=True).stdout[-200:]); print('ok')
