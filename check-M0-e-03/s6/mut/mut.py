#!/usr/bin/env python3
"""mut.py <mirror dir> <name>: restore the mirror's water sources from the tree, apply one mutant, run the water folder
(full strength, one worker, the NEAR seed), write <name>.log/.json/.rc/.failed.txt, restore and compare."""
import sys, os, subprocess, json, shutil, filecmp
D='/home/user/maps-scratch/waves/check-M0-e-03/s6'
TREE='/home/user/maps-architecture/plat/packages/site/src/water'
FILES=['stage.ts','faces.ts','offset.ts','polygons.ts']
COND='if (c === null || (area2(r) < 0 && Math.abs(area2(c)) < 2 * SLIVER_AREA_CM2)) continue;'
NAMED="const named = attempt.refused?.role === 'shore' ? attempt.refused.entity : undefined;"
STEP3="    for (const t of tries) {\n      const s = mendStep(t.rings, reach, covered);\n      const kept = soundParts(s.rings, simple, reach, covered);"
HALF='if (keptArea <= leftArea || proveRings(kept, covered) !== null) return null;'
STUMP='if (longest < 2 * width) return `no sound part as long as twice its width of ${String(Math.round(width))} cm`;'
BARBTAIL="    if (changed) continue;\n    const at = out.findIndex((w, i) => {\n      if (fixed(w)) return false;\n      const a = out[(i + out.length - 1) % out.length];\n      const b = out[(i + 1) % out.length];\n      return barbAt(a, w, b) || barbAt(b, w, a);\n    });\n    if (at < 0) break;\n    out.splice(at, 1);\n    changed = true;\n"
BARBHEAD="    changed = false;\n    for (let i = 0; i < out.length && out.length > 3; i += 1) {\n"
BARBFIRST="    changed = false;\n    {\n      const at = out.findIndex((w, i) => {\n        if (fixed(w)) return false;\n        const a = out[(i + out.length - 1) % out.length];\n        const b = out[(i + 1) % out.length];\n        return barbAt(a, w, b) || barbAt(b, w, a);\n      });\n      if (at >= 0) {\n        out.splice(at, 1);\n        changed = true;\n        continue;\n      }\n    }\n    for (let i = 0; i < out.length && out.length > 3; i += 1) {\n"
# name: list of (file, old, new, occurrence or None for the only one)
M={
 'CONTROL': [],
 # LINE 1
 'L1a-body-never-drops': [('stage.ts','      if (at <= 0) break;','      if (at <= 0 || at > 0) break;',None)],
 'L1b-riverRefused-unset': [('stage.ts','riverRefused = at === 0;','riverRefused = false;',None)],
 'L1c-no-estuary-branch': [('stage.ts',"if (named !== undefined && named.startsWith('water:estuary:') && mouth !== undefined && mouth !== 'none') {",'if (named === null) {',None)],
 'L1d-pattern-fallback-tributary': [('stage.ts',NAMED,"const pat = /\\(shore, ([^)]+)\\)/.exec(attempt.detail)?.[1]; const named = attempt.refused?.role === 'shore' ? attempt.refused.entity : pat !== undefined && pat.startsWith('water:tributary:') ? pat : undefined;",None)],
 'L1e-pattern-fallback-estuary': [('stage.ts',NAMED,"const pat = /\\(shore, ([^)]+)\\)/.exec(attempt.detail)?.[1]; const named = attempt.refused?.role === 'shore' ? attempt.refused.entity : pat !== undefined && pat.startsWith('water:estuary:') ? pat : undefined;",None)],
 'L1f-role-not-read': [('stage.ts',NAMED,'const named = attempt.refused?.entity;',None)],
 'L1g-waterFaces-drops-field': [('faces.ts','...(r.refused === undefined ? {} : { refused: r.refused }) };',' };',None)],
 # LINE 2
 'L2a-le-at-4m2': [('polygons.ts',COND,COND.replace('< 2 * SLIVER','<= 2 * SLIVER'),0)],
 'L2b-winding-of-clean': [('polygons.ts',COND,COND.replace('area2(r) < 0','area2(c) < 0'),0)],
 # LINE 3
 'L3a-no-barb': [('offset.ts','    if (at < 0) break;','    if (at < 0 || at >= 0) break;',None)],
 'L3b-v-before-w-alone': [('offset.ts','return barbAt(a, w, b) || barbAt(b, w, a);','return barbAt(a, w, b);',None)],
 'L3c-v-after-w-alone': [('offset.ts','return barbAt(a, w, b) || barbAt(b, w, a);','return barbAt(b, w, a);',None)],
 'L3d-lt-for-le': [('offset.ts','segDist2(v, w, z) <= LATTICE.attractCm * LATTICE.attractCm','segDist2(v, w, z) < LATTICE.attractCm * LATTICE.attractCm',None)],
 'L3e-27cm': [('offset.ts','segDist2(v, w, z) <= LATTICE.attractCm * LATTICE.attractCm','segDist2(v, w, z) <= (LATTICE.attractCm + 1) * (LATTICE.attractCm + 1)',None)],
 'L3f-no-60-degrees': [('offset.ts','dot > 0 && 4 * dot * dot > (ax * ax + ay * ay) * (bx * bx + by * by) && ','dot > 0 && ',None)],
 'L3g-fixed-not-read': [('offset.ts','      if (fixed(w)) return false;\n','',None)],
 'L3h-barbs-before-needles': [('offset.ts',BARBTAIL,'',None),('offset.ts',BARBHEAD,BARBFIRST,None)],
 'L3k-own-25cm': [('offset.ts','segDist2(v, w, z) <= LATTICE.attractCm * LATTICE.attractCm','segDist2(v, w, z) <= (LATTICE.attractCm - 1) * (LATTICE.attractCm - 1)',None)],
 # LINE 4
 'L4a-edge-step-off': [('polygons.ts','return gap > 0 && gap <= OVERLAY_REACH_CM ? Math.sign(v) * lim : v;','return v;',None)],
 'L4b-reach-60': [('polygons.ts','export const OVERLAY_REACH_CM = 37;','export const OVERLAY_REACH_CM = 60;',None)],
 'L4c-reach-74': [('polygons.ts','export const OVERLAY_REACH_CM = 37;','export const OVERLAY_REACH_CM = 74;',None)],
 'L4d-own-reach-36': [('polygons.ts','export const OVERLAY_REACH_CM = 37;','export const OVERLAY_REACH_CM = 36;',None)],
 # LINE 5
 'L5a-step-off': [('polygons.ts','  if (covered.length > 0) {\n'+STEP3,'  if (covered.length < 0) {\n'+STEP3,None)],
 'L5b-first-body-too': [('polygons.ts','  if (covered.length > 0) {\n'+STEP3,'  if (covered.length >= 0) {\n'+STEP3,None)],
 'L5c-half-not-read': [('polygons.ts',HALF,'if (proveRings(kept, covered) !== null) return null;',None)],
 'L5d-part-not-named': [('polygons.ts',"  for (const p of left) how.push(","  for (const p of [] as typeof left) how.push(",None)],
 'L5e-shards-not-named': [('polygons.ts',"const how = rings.some((r) => Math.abs(area2(r)) < 2 * SLIVER_AREA_CM2) ? ['shards dropped'] : [];",'const how: string[] = [];',None)],
 'L5f-two-old-causes-alone': [('polygons.ts',STEP3,STEP3.replace('for (const t of tries) {\n','for (const t of tries) {\n      if (t.cause !== NEAR_TOUCH && t.cause !== MEETS_EARLIER) continue;\n'),None)],
 'L5g-kept-not-proved-together': [('polygons.ts',HALF,'if (keptArea <= leftArea) return null;',None)],
 'L5h-throughWater-not-read': [('polygons.ts','if (proveRings(part, covered) === null && !throughWater(part, covered)) {','if (proveRings(part, covered) === null) {',None)],
 'L5i-end-not-read': [('polygons.ts',"  if (endsInLand(kept, simple.pts, reach, covered)) return 'its sound parts end in dry land';\n",'',None)],
 'L5j-no-bound': [('polygons.ts','for (let d = 1; d <= END_GAP_CM; d += 1) {','for (let d = 1; at + d <= length; d += 1) {',None)],
 'L5k-none-allowed': [('polygons.ts','const END_GAP_CM = 100;','const END_GAP_CM = 1;',None)],
 'L5l-walk-up-the-course': [('polygons.ts','  if (insideRings(rings, chain[chain.length - 1])) return false;\n  const arcs = arcLengths(chain);','  chain = chain.slice().reverse();\n  if (insideRings(rings, chain[chain.length - 1])) return false;\n  const arcs = arcLengths(chain);',None)],
 'L5m-edge-not-an-end': [('polygons.ts','if (insideRings(covered, q) || Math.abs(q.x) >= reach.x || Math.abs(q.y) >= reach.y) return false;','if (insideRings(covered, q)) return false;',None)],
 'L5n-goes-on-never': [('polygons.ts',"${p.to > keptTo ? ', where its course goes on' : ''}",'',None)],
 'L5o-goes-on-always': [('polygons.ts',"${p.to > keptTo ? ', where its course goes on' : ''}",', where its course goes on',None)],
 'L5p-stump-not-read': [('polygons.ts','  '+STUMP+'\n','',None)],
 'L5q-stump-gt-for-ge': [('polygons.ts',STUMP,STUMP.replace('longest < 2 * width','longest <= 2 * width'),None)],
 'L5r-stump-half-the-width': [('polygons.ts',STUMP,STUMP.replace('longest < 2 * width','longest < width'),None)],
 'L5s-own-tie-stands': [('polygons.ts',HALF,HALF.replace('keptArea <= leftArea','keptArea < leftArea'),None)],
 'L5u-own-last-text': [('polygons.ts','short ??= kept;','short = kept;',None)],
 'L5v-own-place-by-y': [('polygons.ts','(q.x < m.x || (q.x === m.x && q.y < m.y) ? q : m)','(q.y < m.y || (q.y === m.y && q.x < m.x) ? q : m)',None)],
 'L5x-own-no-mendStep': [('polygons.ts','const kept = soundParts(s.rings, simple, reach, covered);','const kept = soundParts(t.rings as Ring[], simple, reach, covered);',None)],
 'L5y-own-no-centimetre-walk': [('polygons.ts','  while (at + 1 < length && insideRings(rings, pointAtArc(chain, arcs, at + 1))) at += 1;\n','',None)],
 'L5z-own-no-chain-point-stands': [('polygons.ts','  if (at < 0) return true;','  if (at < 0) return false;',None)],
}
def restore(mir):
    for f in FILES: shutil.copyfile(f'{TREE}/{f}', f'{mir}/packages/site/src/water/{f}')
def clean(mir):
    return all(filecmp.cmp(f'{TREE}/{f}', f'{mir}/packages/site/src/water/{f}', shallow=False) for f in FILES)
if __name__=='__main__':
    if sys.argv[1]=='--list': print('\n'.join(M)); sys.exit(0)
    mir,name=sys.argv[1],sys.argv[2]
    out=f'{D}/mut/{name}'
    if os.path.exists(out+'.rc'): sys.exit(0)
    restore(mir)
    for f,old,new,occ in M[name]:
        p=f'{mir}/packages/site/src/water/{f}'; s=open(p).read(); n=s.count(old)
        if occ is None:
            if n!=1: open(out+'.rc','w').write(f'APPLY-FAIL {f} count {n}\n'); restore(mir); sys.exit(3)
            s=s.replace(old,new)
        else:
            if n<=occ: open(out+'.rc','w').write(f'APPLY-FAIL {f} count {n}\n'); restore(mir); sys.exit(3)
            i=-1
            for _ in range(occ+1): i=s.index(old,i+1)
            s=s[:i]+new+s[i+len(old):]
        open(p,'w').write(s)
    env=dict(os.environ); env.pop('PLAT_FUZZ_RUNS',None); env['PLAT_FUZZ_SEED']='-1328172505'
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=default','--reporter=json',f'--outputFile={out}.json','packages/site/test/water'],cwd=mir,env=env,stdout=open(out+'.log','w'),stderr=subprocess.STDOUT)
    failed=[]
    try:
        j=json.load(open(out+'.json'))
        for t in j['testResults']:
            fa=[a for a in t['assertionResults'] if a['status']=='failed']
            for a in fa: failed.append(os.path.basename(t['name'])+' > '+a['fullName'])
            if t['status']!='passed' and not fa: failed.append(os.path.basename(t['name'])+' > (file) '+str(t.get('message',''))[:160])
    except Exception as e: failed.append('NO-REPORT '+str(e))
    open(out+'.failed.txt','w').write('\n'.join(failed)+('\n' if failed else ''))
    restore(mir)
    open(out+'.rc','w').write(f'{r.returncode} clean={clean(mir)}\n')
