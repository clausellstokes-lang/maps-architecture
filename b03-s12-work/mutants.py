# The self-check of round S12: each fault alone in the mirror, the named tests, one worker, --bail=1; restored and compared after each.
import subprocess,sys,os,json,shutil
SRC='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s12/plat/'; OUT='/home/user/maps-scratch/waves/b03-s12-work/mut/'
P='packages/layout/src/infill/plan/'; T='packages/layout/test/infill/plan/'; B='bench/test/plan-first/'
H=[T+'write.test.ts',T+'commit.test.ts',T+'groups.test.ts',T+'ladder.test.ts',T+'refused.test.ts']
os.makedirs(OUT,exist_ok=True)
X=[
('L1-1*','a seed dropped from the records','write.ts','blockFaces: [...plan.blockFaces],\n    minted','blockFaces: plan.blockFaces.map((b, i) => (i === 3 ? { ...b, seeds: b.seeds.slice(1) } : b)),\n    minted',H),
('L1-2*','a stop record\'s threshold swapped with the minor extent','ladder.ts','      tauCm: plan0.stop.tauCm,\n      minorCm: plan0.minorCm,','      tauCm: plan0.minorCm,\n      minorCm: plan0.stop.tauCm,',H),
('L1-3*','the live list left empty','write.ts','  ctx.live.push(...result.minted);\n','',H),
('L1-4','the widths not handed on','write.ts','  for (const w of result.ways) ctx.widths.set(w.id, w.width as number);\n','',H),
('L1-5','the warnings not handed on','write.ts','  if (typeof sink?.warning === \'function\') for (const [code, n] of result.warningList) sink.warning(code, n);\n','',H),
('L1-6','a portal\'s row left out of the record','prove.ts','portal === null ? []','portal === null || portal !== null ? []',H),
('L1-7','a junction\'s row at every end, fresh or not','prove.ts','...(end.fresh ? [{','...(end.fresh || !end.fresh ? [{',H),
('L1-8','a junction\'s row left out of the record','prove.ts','...(end.fresh ? [{','...(end.fresh && !end.fresh ? [{',H),
('L1-9','a portal\'s bearing read from its other neighbour','write.ts','lane.chain[e === 0 ? 1 : lane.chain.length - 2]','lane.chain[e === 0 ? lane.chain.length - 1 : 0]',H+[B+'ladder-integrated.test.ts']),
('L1-10','a group\'s limit that of its first district','write.ts','laid.reduce((sum, x) => sum + limitOf(x, to), 0)','limitOf(laid[0], to)',H),
('L1-11','a district\'s result with its faces as they were written, not as the stage left them','write.ts','...(x.plan === null ? {} : { blockFaces: [...x.plan.blockFaces] })','',H+[B+'written-integrated.test.ts']),
('L2-1*','the bar list not handed on','groups.ts','parts, how, entry, barred), parts)','parts, how, entry), parts)',H),
('L2-2*','the roll-back of one lane only: the old plan without it, not the district planned again','groups.ts','prepare(job, planDistrict(stage.read(job), stage.input(job), parts, how, entry, barred), parts)','prepare(job, { ...plan, lanes: plan.lanes.filter((_, i) => i !== refusal.lane) }, parts)',H),
('L2-2b*','the batch keeps what it wrote before the refused record','write.ts','if (!r.ok) return err(r.code, r.detail);\n      }\n      return ok(null);','if (!r.ok) return ok(null);\n      }\n      return ok(null);',H),
('L2-3','the last lane barred alone','groups.ts','entry, barred), parts)','entry, barred.slice(-1)), parts)',H),
('L2-4','seven plans made again','groups.ts','MOST_COMMITS = 8','MOST_COMMITS = 7',H),
('L2-5','what is read as the stage begins read again','groups.ts','how, entry, barred)','how, undefined, barred)',H),
('L2-6','the bar a lane\'s id','ladder.ts','if (isBarred(cand.chain, this.barred)) return no(\'barred\');','if (this.barred.length > 0 && this.lanes.length === 0) return no(\'barred\');',H),
('L2-7','a refusal at the commit names no lane','prove.ts','  for (const [, px, py] of detail.matchAll(POINT)) {','  if (detail.startsWith(\'clearance: \')) return -1;\n  for (const [, px, py] of detail.matchAll(POINT)) {',H),
('L2-8','a refused batch charged to every plan of the group','groups.ts','const why = item.fault === null && together ? null : writeOne(item, stage);','const why = item.fault === null && together ? null : proved.length > 1 && item.fault === null ? { code: \'E_INVARIANT\', detail: \'\', lane: -1 } : writeOne(item, stage);',H),
('L2-9','today\'s form handed a test\'s faults','write.ts','    delete ctx.faults;\n','',H),
('L2-10','the widths and the live list entered a second time for today\'s form','write.ts','      if (r.ok) enter(job, r.value);','      if (r.ok) handOn(r.value, { widths, live }, sc);\n      if (r.ok) enter(job, r.value);',H),
('L2-11','a barred try not charged','ladder.ts','    if (!this.charge(\'candidates\')) return no(\'work_cut\');\n    if (isBarred(cand.chain, this.barred)) return no(\'barred\');','    if (isBarred(cand.chain, this.barred)) return no(\'barred\');\n    if (!this.charge(\'candidates\')) return no(\'work_cut\');',H),
('L2-12','the half a spine cut off not answered for','ladder.ts','      for (let half = before; half < this.town.net.faces.length; half += 1) this.ended.push({ face: half, block });\n','',H),
('L2-13','the faces not asked in the proof','prove.ts','if (face !== null) return {','if (face !== null && face === \'\') return {',H),
('L2-14','the proof left out','prove.ts','  const r = parts.proveSubdivision(record);\n  return r.ok ? null :','  const r = parts.proveSubdivision(record);\n  return r.ok || !r.ok ? null :',H),
('L2-15','a batch a district in a group','groups.ts','proved.length > 1 && stage.write(proved).ok','proved.length > 99 && stage.write(proved).ok',H),
('L2-16','the first laid of the lanes that end on a point','prove.ts','for (let lane = record.rowSets.length - 1; lane >= 0; lane -= 1)','for (let lane = 0; lane < record.rowSets.length; lane += 1)',H),
('L2-17','the edge\'s row set not read','prove.ts','return rows[e];','continue;',H),
('L2-18','a bar holds one direction alone','ladder.ts',' || b.every((q, i) => same(q, chain[n - 1 - i]))','',H),
('L3-1*','`record` leaves the seed as it stopped','ladder.ts','const seed = poleOf(part.rings) ?? s.seed;','const seed = s.seed;',H),
('L3-2','the same for a further part alone','ladder.ts','const seed = poleOf(part.rings) ?? s.seed;','const seed = s.land >= 0 ? s.seed : (poleOf(part.rings) ?? s.seed);',H),
('L3-3','the same for a block\'s own alone','ladder.ts','const seed = poleOf(part.rings) ?? s.seed;','const seed = s.land < 0 ? s.seed : (poleOf(part.rings) ?? s.seed);',H),
('L3-1t*','as L3-1, on the towns','ladder.ts','const seed = poleOf(part.rings) ?? s.seed;','const seed = s.seed;',[B+'written-integrated.test.ts',B+'written-fusion.test.ts']),
('L1-1t*','as L1-1, on the towns','write.ts','blockFaces: [...plan.blockFaces],\n    minted','blockFaces: plan.blockFaces.map((b, i) => (i === 3 ? { ...b, seeds: b.seeds.slice(1) } : b)),\n    minted',[B+'ladder-fusion.test.ts']),
('L1-3t*','as L1-3, on the towns','write.ts','  ctx.live.push(...result.minted);\n','',[B+'ladder-fusion.test.ts']),
]
only=sys.argv[1:] 
for f in {x[2] for x in X}: assert True
for i,what,f,a,b,_ in X:
    assert open(SRC+P+f).read().count(a)==1,(i,open(SRC+P+f).read().count(a))
print(len(X),'mutants, every old text found once',flush=True)
if only==['check']: sys.exit()
for i,what,f,a,b,tests in X:
    if only and i not in only: continue
    n=i.replace('*','')
    if os.path.exists(OUT+n+'.rc') and not only: continue
    s=open(SRC+P+f).read(); open(M+P+f,'w').write(s.replace(a,b))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1','--reporter=default','--reporter=json','--outputFile='+OUT+n+'.json',*tests],cwd=M,stdout=open(OUT+n+'.log','w'),stderr=subprocess.STDOUT)
    shutil.copyfile(SRC+P+f,M+P+f); assert open(M+P+f).read()==s
    try:
        j=json.load(open(OUT+n+'.json')); k=[t['name'].split('/')[-1]+" '"+x['title']+"' :: "+(x['failureMessages'] or [''])[0].split('\n')[0][:160] for t in j['testResults'] for x in t['assertionResults'] if x['status']=='failed']
    except Exception as e: k=[str(e)]
    print(i,'|',what,'|','KILLED' if r.returncode else 'SURVIVED','|',k[:1],flush=True)
    open(OUT+n+'.rc','w').write(str(r.returncode))
print('done',flush=True)
