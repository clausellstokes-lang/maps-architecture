# check/M0-c-04-close-s10 — the round's lines switched off one at a time in mirror m3; the tracing copies of s5cd seeds/city/prune run under each.
import subprocess,os,shutil,sys
S='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/check-M0-c-04/m3/plat/'; OUT='/home/user/maps-scratch/waves/check-M0-c-04/switch/'
os.makedirs(OUT,exist_ok=True)
MR='packages/layout/src/growth/mainRoads.ts'; CP='packages/layout/src/growth/capacity.ts'
FT="    field: fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),"
E1=(MR,FT,"    field: slice.field,")
E2=(MR,"      let r: Course | Miss | null = forked(here, outline);","      let r: Course | Miss | null = null;")
E3=(MR,"    if (lastWall(state) === null) return stageBoundary(state.field, k, land, asked);","    return stageBoundary(state.field, k, land, asked);")
E4a=(MR,"(boundary.ribbon === true ? before : boundary)","boundary")
E4b=(MR,"    b0.ribbon === true\n      ? crossingsThrough(before.set.outline,","    b0.ribbon !== true && b0.ribbon === true\n      ? crossingsThrough(before.set.outline,")
E5=(CP,"stageBoundary(ribbon ? b.source : state.field,","stageBoundary(state.field,")
V=[('V0-as-landed',[]),('V1-line1-off',[E1]),('V2-line2-off',[E2]),('V3-line3-and-4-off',[E3]),('V4-line4-off',[E4a,E4b]),('V5-lines-1-2-3-4-off',[E1,E2,E3]),('V6-loan-off',[E5])]
T='packages/layout/test/growth/s5cd/'
for name,eds in V:
    if os.path.exists(OUT+name+'.rc'): continue
    for f,a,b in eds:
        s=open(M+f).read()
        if s.count(a)!=1: sys.exit('BAD '+name+' '+a[:60])
        open(M+f,'w').write(s.replace(a,b))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',T+'zz-seeds.test.ts',T+'zz-city.test.ts',T+'zz-prune.test.ts','-t','seed (2|3|6)'],cwd=M,env={**os.environ,'ZZOUT':OUT+name+'.zz'},stdout=open(OUT+name+'.log','w'),stderr=subprocess.STDOUT)
    for f in {f for f,_,_ in eds}:
        shutil.copyfile(S+f,M+f)
        if subprocess.run(['cmp','-s',S+f,M+f]).returncode!=0: sys.exit('restore failed')
    open(OUT+name+'.rc','w').write(str(r.returncode)+'\n')
    print(name,r.returncode,flush=True)
