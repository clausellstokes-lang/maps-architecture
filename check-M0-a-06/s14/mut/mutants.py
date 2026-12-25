# mutants.py <mirror plat dir> <id>|restore|list : applies ONE mutant to the mirror (never the tree); 'restore' copies the tree mirror's files back.
import sys, shutil
S='/home/user/maps-scratch/waves/check-M0-a-06/s14'
REL='packages/kernel/src/tx/relevel.ts'; WH='packages/kernel/src/invariants/whole.ts'
T1='packages/kernel/test/tx/demotion.test.ts packages/kernel/test/tx/hardening.test.ts'
T2='packages/kernel/test/invariants/fixtures.test.ts'
M={}
def m(id,file,old,new,tests,what): M[id]=(file,old,new,tests,what)
# ---- LINE 1
m('A01',REL,None,None,T1,"the head's relevel.ts whole (its probes)")
m('A02',REL,"return r.outlines.every((o, i) => goesRound(p, o, h) === (i === 0));","return goesRound(p, r.outlines[0], h);",T1,'the holes left out of the containment test')
m('A03',REL,["const sides = heldIn(lv - 1, parent).filter((q) => q.level === lv);\n    for (const q of sides) heldBy.get(k)?.delete(q);","const { cycles, at, outerOf, holesOf } = cutOf(lv, parent, rings);"],
  ["const sides = heldIn(lv - 1, parent).filter((q) => q.level === lv && (q.h >> 1) === ((globalThis as { CUR?: number }).CUR ?? -1) >> 1);\n    for (const q of sides) heldBy.get(k)?.delete(q);","(globalThis as { CUR?: number }).CUR = plan.h;\n    cuts.delete(`${lv - 1}:${parent}`);\n    const { cycles, at, outerOf, holesOf } = cutOf(lv, parent, rings);"],T1,'the other sides of (b) left out (the cut made for one edge alone, per edge)')
m('A04',REL,"if (o !== i && (best === undefined || smaller(cycles[o], cycles[best])) && round(o, i)) best = o;","if (o !== i && cycles[o].area > 0 && (best === undefined || smaller(cycles[o], cycles[best])) && round(o, i)) best = o;",T1,'the nested hole kept (only outer rings compete for a hole)')
m('A05',REL,"for (let m = plan.level - 1; m >= plan.old && holder === undefined; m--) holder","for (let m = plan.old; m <= plan.level - 1 && holder === undefined; m++) holder",T1,'the levels read coarsest first')
m('A06',REL,"for (let m = plan.level - 1; m >= plan.old && holder === undefined; m--) holder = keptAt(m as Level).find((r) => regionHolds(p, r, plan.h));\n    if (holder !== undefined) give(plan, holder);\n    else check(",
  "for (let m = plan.level - 1; m >= plan.level - 1 && m >= plan.old && holder === undefined; m--) holder = keptAt(m as Level).find((r) => regionHolds(p, r, plan.h));\n    if (holder === undefined) { const c = plan.bases.find((b) => isFaceLive(p, b.level, b.f)); if (c !== undefined) holder = { level: c.level, f: c.f }; }\n    if (holder !== undefined) give(plan, holder);\n    else check(",T1,'only the level next above read (then the plan\'s coarser records, as the head)')
m('A07',REL,"for (const q of heldIn(lv - 1, parent)) if (regionHolds(p, made, q.h)) give(q, made);","",T1,"a side's holder never moved when a record is made")
m('A08',REL,"for (const q of heldIn(m - 1, parent)) give(q, { level: m as Level, f });","",T1,"an own child's sides not moved to it")
m('A09',REL,"    kept[level] = regions;\n","",T1,'every record read again for every side (keptAt not kept)')
m('A10',REL,"    if (had !== undefined) return had;\n    const cycles: Outline[] = [];\n    const at = new Map<HalfEdgeId, number>();\n    const sides = heldIn(lv - 1, parent).filter((q) => q.level === lv);\n    for (const q of sides) heldBy.get(k)?.delete(q);",
  "    void had;\n    const cycles: Outline[] = [];\n    const at = new Map<HalfEdgeId, number>();\n    const sides = heldIn(lv - 1, parent).filter((q) => q.level === lv);",T1,"a parent's cycles walked again for each record made in it")
m('A11',REL,"(demoted.get(h >> 1) ?? T.level[h >> 1]) === up","T.level[h >> 1] === up",T1,'the ancestor gathering reads the old level of an edge demoted to the parent\'s level')
m('A12',REL,"|| ownLevelEdge.has(k) || based.has(k)) continue;","|| ownLevelEdge.has(k)) continue;",T1,"K05's own: a materialise base walked as an ancestor")
m('A13',REL,"Math.abs(a.area) < Math.abs(b.area) || (a.area === -b.area && a.area > 0)","Math.abs(a.area) < Math.abs(b.area)",T1,"`smaller`: an outer ring no longer before the outline of its own component")
m('A14',REL,"const order = plans.slice().sort((a, b) => a.level - b.level\n","const order = plans.slice().sort((a, b) => b.level - a.level\n",T1,'finer targets first')
m('A15',REL,"const g = cycles[i].ring.find((h) => at.get(h ^ 1) !== o);","const g = cycles[i].ring[0] as HalfEdgeId | undefined;",T1,'`round` reads the first edge of the cycle whatever')
m('A16',REL,"    for (const q of sides) heldBy.get(k)?.delete(q);\n","",T1,"a cut's sides stay on the parent's list")
m('A17',REL,"if (coveredBy[lv].has(plan.h) || madeOn[lv].has(plan.h)) continue;","if (coveredBy[lv].has(plan.h)) continue;",T1,'a side on a ring of a record made in this pass is served again')
m('A18',REL,"const rings = faceWalk(p, level, f);\n      chargeTx(t, TX_FACES_WALKED, rings.length);\n      return { level, f, outlines","const rings = faceWalk(p, level, f);\n      return { level, f, outlines",T1,"the kept records' rings walked uncharged")
# ---- LINE 2
m('B01',WH,"  return verdict(row, subjects, [...out].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), m);\n}\n\n/** (iv) of","  out.clear();\n  return verdict(row, subjects, [...out].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), m);\n}\n\n/** (iv) of",T2,'the row off')
m('B02',WH,"        for (const ring of rings) {\n          for (const h of ring) {\n            if (by[h] === f) twice.push(h);","        for (const ring of rings.slice(0, 1)) {\n          for (const h of ring) {\n            if (by[h] === f) twice.push(h);",T2,'outer rings only')
m('B03',WH,"if (own && (outer || level > 0)) out.add(`no L${level} record lists the ring ${at(ring)}, which holds an edge of the level`);\n        else if","if (own && (outer || level > 0)) void 0;\n        else if",T2,'(ii) off')
m('B04',WH,"else if (!outer && held(level, h)) out.add(","else if (false as boolean) out.add(",T2,'(iii) off')
m('B05',WH,"  if (rings.length === 1) return outer[0] ? [] : [0];\n","  if (rings.length >= 1) return [];\n  if (rings.length === 1) return outer[0] ? [] : [0];\n",T2,'(iv) off')
m('B06',WH,"      if (rings.some((ring) => ring.includes(h ^ 1))) return false;\n","",T2,'(iii): the face on the other side not left out')
m('B07',WH,"    for (const level of LEVELS) {\n      const by = new Int32Array","    for (const level of [2] as Level[]) {\n      const by = new Int32Array",T2,'the row read at L2 only')
m('B08',WH,"else if (by[h] >= 0) shared.push(h);","else if (by[h] >= 0) void 0;",T2,'(i) off')
m('B09',WH,"return [euler(plat), references(plat, ctx), ...batch, faceRecords(plat)];","return [euler(plat), references(plat, ctx), faceRecords(plat), ...batch];",T2+' packages/testkit/test/runner/planted.test.ts','checkCI lists the row before the batch rows')
m('B10',WH,"return [references(plat, ctx), faceRecords(plat)].map((r) => ({ ...r, scope: 'save' }));","return [references(plat, ctx)].map((r) => ({ ...r, scope: 'save' }));",T2,'checkSave without the row')
m('B11',WH,"    references(plat, ctx),\n    faceRecords(plat),\n    vacuous(","    references(plat, ctx),\n    vacuous(",T2,'checkStageEnd without the row')
m('B12',WH,"return outer[i] || !inside(i, 0) || rings.some((_r, k) => k > 0 && k !== i && inside(i, k));","return outer[i] || !inside(i, 0);",T2,'(iv): a hole inside another hole of the record passes')
m('B13',WH,"return outer[i] || !inside(i, 0) || rings.some(","return outer[i] || rings.some(",T2,'(iv): a hole outside the outer ring passes')
m('B14',WH,"if (twice.length > 0) out.add(","if (twice.length > 1e9) out.add(",T2,"'twice' off")
m('B15',WH,"else if (!outer && held(level, h)) out.add(","else if (held(level, h)) out.add(",T2,'(iii): a ring of positive area read as a hole too (reported twice)')
m('B16',WH,"return rings.every((ring, i) => insideDoubledRing(pointsOf(ring), X[a] + X[b], Y[a] + Y[b]) === (i === 0));","return insideDoubledRing(pointsOf(rings[0]), X[a] + X[b], Y[a] + Y[b]);",T2,"(iii): the asked record's holes not read (a chain in an island then fails)")
m('B17',WH,"return outer[i] || !inside(i, 0)","return !inside(i, 0)",T2,'(iv): a hole that winds as an outer ring passes')
if __name__=='__main__':
    plat,id=sys.argv[1],sys.argv[2]
    assert plat.startswith(S+'/m'), 'mutants go to a mutant mirror only'
    if id=='list':
        for k,v in M.items(): print(k,'|',v[0].split('/')[-1],'|',v[4])
        sys.exit(0)
    for f in (REL,WH): shutil.copyfile(f'{S}/tree/plat/{f}',f'{plat}/{f}')
    if id=='restore': sys.exit(0)
    file,old,new,tests,what=M[id]
    if id=='A01': shutil.copyfile(f'{S}/base/plat/{REL}',f'{plat}/{REL}')
    else:
        s=open(f'{plat}/{file}').read()
        olds,news=(old,new) if isinstance(old,list) else ([old],[new])
        for o,nw in zip(olds,news):
            n=s.count(o)
            assert n==1, f'{id}: the old text occurs {n} times'
            s=s.replace(o,nw)
        open(f'{plat}/{file}','w').write(s)
    print(tests)
