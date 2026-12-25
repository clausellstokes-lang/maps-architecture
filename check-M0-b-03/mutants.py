#!/usr/bin/env python3
# The closing checker's own mutants of M0-b-03 S12 (lane check/M0-b-03-close-s12). Two mirrors, one mutant each at a time, one worker.
import os, shutil, subprocess, sys, threading, queue, json
D='/home/user/maps-scratch/waves/check-M0-b-03'
TREE='/home/user/maps-architecture/plat'
PL='packages/layout/src/infill/plan/'
W,P,G,L=PL+'write.ts',PL+'prove.ts',PL+'groups.ts',PL+'ladder.ts'
HAND=['packages/layout/test/infill/plan/'+f for f in ('write.test.ts','commit.test.ts','groups.test.ts','ladder.test.ts')]
TOWN=[(['bench/test/plan-first/ladder-integrated.test.ts'],'seed 1$'),(['bench/test/plan-first/written-integrated.test.ts'],'seed 4$')]
# id, line, file, old, new, what, always-town
M=[
 ('W1',1,W,"blockFaces: [...plan.blockFaces],\n    minted","blockFaces: plan.blockFaces.map((b) => (b.seeds.length > 1 ? { ...b, seeds: b.seeds.slice(0, -1) } : b)),\n    minted",'resultOf: the last seed of a split block dropped',True),
 ('W2',1,W,"blockFaces: [...plan.blockFaces],\n    minted","blockFaces: plan.blockFaces.map((b) => (b.stop === null ? b : { ...b, stop: { ...b.stop, tauCm: b.stop.minorCm, minorCm: b.stop.tauCm } })),\n    minted",'resultOf: a stop record: tau and minor swapped',True),
 ('W2c',1,L,"eLoCm: this.eLo,\n      eHiCm: this.eHi,","eLoCm: this.eHi,\n      eHiCm: this.eLo,",'ladder: a stop record: the two depths swapped',True),
 ('W3',1,W,"  ctx.live.push(...result.minted);\n","",'handOn: the live list left empty',True),
 ('W3b',1,W,"minted: [...plan.minted],","minted: [],",'resultOf: nothing minted returned',True),
 ('W3c',1,W,"handOn(r, { widths, live }, sc);","handOn(r, { widths, live: [] }, sc);",'townStage.write: the live list left empty in a grouped run',True),
 ('W4',1,W,"  for (const w of result.ways) ctx.widths.set(w.id, w.width as number);\n","",'handOn: the widths not handed on',False),
 ('W6',1,W,"warningList: sortedKeys(warnings).map((code) => [code, warnings[code]] as const),","warningList: [],",'resultOf: no warning list',False),
 ('W7',1,W,"      seam.portals.push(portal);\n","",'resultOf: the seams without the new portals',False),
 ('W11',1,W,"laid.length === 1 ? { kind: 'district', id: laid[0].plan.town.district } : { kind: 'stage', stage: S8 }","{ kind: 'district', id: laid[0].plan.town.district }",'loaderOf: a group written as the batch of its first district',False),
 ('W14',1,W,"const laid = items.filter((x) => x.record !== null);","const laid = items;",'loaderOf: a plan without a lane opens a batch',False),
 ('W15',1,W,"...(x.plan === null ? {} : { blockFaces: [...x.plan.blockFaces] })","",'townStage.result: the faces as written, not as the end left them',False),
 ('W16',1,W,"ok({ ...r.value, seams: shared.seams, ","ok({ ...r.value, ",'townStage.result: the seams as the district left them',False),
 ('W17',2,W,"    delete ctx.faults;\n","",'townStage: today\'s form handed the faults',False),
 ('W18',2,W,"      if (r.ok) enter(job, r.value);\n      else results.set(job.district, r);","      results.set(job.district, r);",'townStage.today: its seams and ways not entered',False),
 ('W19',2,W,"      if (!w.ok) return w;\n      for (const { job, plan } of items) {","      for (const { job, plan } of items) {",'townStage.write: a refused batch\'s records entered all the same',False),
 ('P1',1,P,"...(end.fresh ? [","...(false && end.fresh ? [",'recordOfPlan: no junction row',True),
 ('P2',1,P,"...(portal === null ? [] :","...(true || portal === null ? [] :",'recordOfPlan: no portal row',True),
 ('P3',1,P,"...(end.fresh ? [","...(true || end.fresh ? [",'recordOfPlan: a junction row at an end that made none',True),
 ('P4',2,P,"if (face !== null) return { code: 'E_INVARIANT', detail: `plan faces: ${face}`, lane: -1 };","",'provePlan: the faces not asked',False),
 ('P5',2,P,"plan.counts.further.cut === 0 ? times","true ? times",'faceUnanswered: twice refused though a further part was cut',False),
 ('P6',2,P,"times.findIndex((n) => n > 1)","-1",'faceUnanswered: twice never refused',False),
 ('P7',2,P,"  if (none >= 0) return `the face ${String(none)} is no block and is not said to have no land of its own`;\n","",'faceUnanswered: a face left out passes',False),
 ('P9',2,P,"const edge = detail.startsWith('subdivision ') ? EDGE.exec(detail) : null;","const edge = null as RegExpExecArray | null;",'laneOf: the edge named is not read',False),
 ('P11',2,P,"for (let lane = record.rowSets.length - 1; lane >= 0; lane -= 1)","for (let lane = 0; lane < record.rowSets.length; lane += 1)",'laneOf: of several lanes at a point the first laid',False),
 ('P12',2,P,"=== 1) return lane;",">= 1) return lane;",'laneOf: a lane that passes a point counts as ending there',False),
 ('G1',2,G,"parts, how, entry, barred), parts);","parts, how, entry), parts);",'again: the bar list not handed on',False),
 ('G2',2,G,"parts, how, entry, barred), parts);","parts, how, undefined, barred), parts);",'again: the entry read anew',False),
 ('G3',2,G,"export const MOST_COMMITS = 8;","export const MOST_COMMITS = 9;",'nine plans made again',False),
 ('G5',2,G,"parts, how, entry, barred), parts);","parts, how, entry, barred.slice(-1)), parts);",'again: only the last refused lane barred',False),
 ('G6',2,G,"const together = proved.length > 1 && stage.write(proved).ok;","const together = proved.length > 1 && (stage.write(proved), true);",'writeGroup: a refused batch taken as written',False),
 ('G7',2,G,"const together = proved.length > 1 && stage.write(proved).ok;","const together = false;",'writeGroup: never one batch',False),
 ('G8',2,G,"lane: item.record === null ? -1 : laneOf(item.record, r.detail) };","lane: -1 };",'writeOne: the arena\'s refusal names no lane',False),
 ('G11',2,G,"const refused = writeGroup(items, stage);","const refused = writeGroup(items, stage);\n    for (const item of items) if (refused.has(item) && items.length > 1) refused.set(item, { ...(refused.get(item) as PlanRefusal), lane: -1 });",'a district refused in a group goes to today\'s form at once',False),
 ('L1',2,L,"    if (isBarred(cand.chain, this.barred)) return no('barred');\n","",'tryOn: the bar list not read',False),
 ('L2',2,L,"    if (!this.charge('candidates')) return no('work_cut');\n    if (isBarred(cand.chain, this.barred)) return no('barred');","    if (isBarred(cand.chain, this.barred)) return no('barred');\n    if (!this.charge('candidates')) return no('work_cut');",'tryOn: a barred try not charged',False),
 ('L3',2,L," || b.every((q, i) => same(q, chain[n - 1 - i])))","|| false)",'isBarred: one way round only',False),
 ('L5',2,L,"      for (let half = before; half < this.town.net.faces.length; half += 1) this.ended.push({ face: half, block });\n","",'ladder: a spine\'s second half not written down',False),
 ('L6',2,L,"        end(-1); // every part of it is recorded, or is counted: no land of its own\n","",'ladder: a face with no land of its own not written down',False),
 ('L8',3,L,"const seed = poleOf(part.rings) ?? s.seed;","const seed = s.seed;",'record: the seed left as the piece stopped',True),
 ('L9',3,L,"(i === s.land ? { ...x, seed, kerb } : x)","(i === s.land ? { ...x, kerb } : x)",'record: a further part keeps its old seed',True),
 ('L10',3,L,"blockFaces[s.block] = { ...b, seeds: [seed], kerb };","blockFaces[s.block] = { ...b, kerb };",'record: a block keeps its old seed',True),
]
def run(mirror, files, t, log):
    cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*files]+(['-t',t] if t else [])
    with open(log,'w') as f:
        try: r=subprocess.run(cmd,cwd=mirror,stdout=f,stderr=subprocess.STDOUT,timeout=1500).returncode
        except subprocess.TimeoutExpired: r=124
    return r
def one(mirror, m):
    mid,line,file,old,new,what,town=m
    out=f'{D}/mut/{mid}'
    if os.path.exists(out+'.rc'): return
    src=open(f'{TREE}/{file}').read()
    if src.count(old)!=1:
        open(out+'.rc','w').write(f'ERROR old occurs {src.count(old)} times\n'); return
    res={}
    try:
        open(f'{mirror}/{file}','w').write(src.replace(old,new))
        res['hand']=run(mirror,HAND,None,out+'.hand.log')
        if town or res['hand']==0:
            for i,(files,t) in enumerate(TOWN): res[f'town{i}']=run(mirror,files,t,out+f'.town{i}.log')
    finally:
        shutil.copyfile(f'{TREE}/{file}',f'{mirror}/{file}')
    open(out+'.rc','w').write(json.dumps(res)+'\n')
def worker(mirror,q):
    while True:
        try: m=q.get_nowait()
        except queue.Empty: return
        one(mirror,m)
if __name__=='__main__':
    only=set(sys.argv[1:])
    q=queue.Queue()
    for m in M:
        if not only or m[0] in only: q.put(m)
    ts=[threading.Thread(target=worker,args=(f'{D}/{x}',q)) for x in ('m1','m2')]
    [t.start() for t in ts]; [t.join() for t in ts]
    open(f'{D}/mut/done','w').write('done\n')
