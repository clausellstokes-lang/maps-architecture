# mutants.py <mirror> <test file under test/siting> <id> ... : each fault planted in the mirror alone, the file run, the source put back.
import subprocess,sys,re,filecmp,shutil,json,os
T='/home/user/maps-architecture/plat/packages/layout/'
S='src/siting/'
M={
 'NEAR0':(S+'slice.ts','if (!nearShore(lattice, g.at, GATE_CLEAR_CM)) {','if (true) {'),
 'D25':(S+'gates.ts',None,None),
 'DIRIN':(S+'gates.ts','for (const step of [-s, s]) {','for (const step of [-s]) {'),
 'DIROUT':(S+'gates.ts','for (const step of [-s, s]) {','for (const step of [s]) {'),
 'OUT':(S+'slice.ts','set = { ...set, outline: moved(at) as LatticePoint[] };','void moved;'),
 'KEEPS':(S+'slice.ts','clearPoint(lattice, g, (p) => moved(p) !== null)','clearPoint(lattice, g, () => true)'),
 'GUARD':(S+'levelset.ts','return keepsSides(outline, set.field.lattice.points, guards(set.contourEdges), keepClear) ? outline : null;','return keepsClear(outline, keepClear) ? outline : null;'),
 'WET':(S+'gates.ts',' && !inWater(lattice, p) && keeps(p)',' && keeps(p)'),
 'FALL':(S+'slice.ts','if (at === null) return { set, gates: placed, stuck: g };','if (at === null) { placed.push(g); continue; }'),
 'MK1':(S+'slice.ts','return lattice.costs.reservations.map((r) => r.ring);','return [];'),
 'CAP1':(S+'levelset.ts','for (const v of [p, q, r]) if (interior[v] === 1) selected[v] = 1;','for (const v of [p, q, r]) if (interior[v] === 1 && selected[v] !== 1 && !capped) { selected[v] = 1; capped = true; }'),
 'K11':(S+'levelset.ts','if (ne !== -1 && nw !== -1) tri(i, ne, nw);',''),
 'K12':(S+'levelset.ts','ring[j + 1 === ring.length ? 0 : j + 1]) < c2) return true;','ring[j + 1 === ring.length ? 0 : j + 1]) < 0) return true;'),
 'K13':(S+'levelset.ts','if (e !== -1 && ne !== -1) tri(i, e, ne);',''),
 'HOLD':(S+'rounded.ts','if (keep?.[i] === 1) return 1;',''),
 'OLDSLICE':('src/enceinte/commit.ts','return { laid: { slice: moved.value,','return { laid: { slice,'),
 'HANDED':('src/enceinte/commit.ts','traced: t, strips: strips.value, slice },','traced: t, strips: strips.value, slice: { ...slice, gates: slice.gates.map((g) => ({ ...g, at: slice.lattice.points[g.edge[0]] })) } },'),
 'NOCOURSE':('src/enceinte/commit.ts','if (laid !== null) {','if (laid !== null && Number(laid) === 0) {'),
 'ROLE':(S+'bank.ts',"roles[r.face].role = 'far';","roles[r.face].role = 'crossed';"),
}
def main():
    mirror=sys.argv[1]+'/packages/layout/'; f='test/siting/'+sys.argv[2]
    shutil.copyfile(T+f,mirror+f)
    env=dict(os.environ,PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'],PLAT_FUZZ_SEED='779804154')
    for m in sys.argv[3:]:
        p,a,b=M[m]
        if m=='D25': a=[l for l in open(T+p).read().split('\n') if l.startswith('export const GATE_CLEAR_CM')][0]; b='export const GATE_CLEAR_CM = 25;'
        s=open(T+p).read(); k=1
        if m in ('K11','K13'): h=s.index('function clearNodes'); n=s[:h]+s[h:].replace(a,b,1); assert n!=s
        else: assert s.count(a)==1,(m,s.count(a)); n=s.replace(a,b)
        if m=='CAP1': n=n.replace('  const reach = CLEAR_CM + 1;\n  for (const ring of clear) {','  const reach = CLEAR_CM + 1;\n  let capped = false;\n  for (const ring of clear) {'); assert 'let capped' in n
        open(mirror+p,'w').write(n)
        j=f'/tmp/mut-{m}-{os.getpid()}.json'
        subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+j,'packages/layout/'+f],cwd=sys.argv[1],env=env,capture_output=True)
        shutil.copyfile(T+p,mirror+p); assert filecmp.cmp(T+p,mirror+p,False)
        r=json.load(open(j)); reds=[(a['title'],re.sub(r'\x1b\[[0-9;]*m','',a['failureMessages'][0])) for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed']
        with open(f'/home/user/maps-scratch/batch/mutants-{sys.argv[2][:5]}.tsv','a') as o:
            o.write(f"{m}\t{len(reds)} of {r['numTotalTests']} red\n")
            for t,e in reds:
                at=re.search(re.escape(sys.argv[2])+r':(\d+)',e)
                o.write(f"{m}\t\t{t}\t{e.split(chr(10))[0][:230]}\t{at.group(1) if at else ''}\n")
        print(m,len(reds),'red',flush=True)
main()
