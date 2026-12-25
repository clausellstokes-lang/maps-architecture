# check/M0-c-04-close-s10 — "a street that now runs outside its stage where none did": the city test's own measure on 9 towns, as landed and with the round's lines off (mirror m3).
import subprocess,os,shutil,sys
S='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/check-M0-c-04/m3/plat/'; OUT='/home/user/maps-scratch/waves/check-M0-c-04/surv/extra2/'
os.makedirs(OUT,exist_ok=True)
MR='packages/layout/src/growth/mainRoads.ts'
FT="    field: fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),"
E1=(MR,FT,"    field: slice.field,")
E2=(MR,"      let r: Course | Miss | null = forked(here, outline);","      let r: Course | Miss | null = null;")
E3=(MR,"    if (lastWall(state) === null) return stageBoundary(state.field, k, land, asked);","    return stageBoundary(state.field, k, land, asked);")
for name,eds in [('W0-as-landed',[]),('W5-lines-off',[E1,E2,E3])]:
    if os.path.exists(OUT+name+'.rc'): continue
    for f,a,b in eds:
        s=open(M+f).read()
        if s.count(a)!=1: sys.exit('BAD '+name)
        open(M+f,'w').write(s.replace(a,b))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','packages/layout/test/growth/s5cd/zz-city2.test.ts','-t','streets in their stage'],cwd=M,env={**os.environ,'ZZOUT':OUT+name+'.zz'},stdout=open(OUT+name+'.log','w'),stderr=subprocess.STDOUT)
    for f in {f for f,_,_ in eds}:
        shutil.copyfile(S+f,M+f)
        if subprocess.run(['cmp','-s',S+f,M+f]).returncode!=0: sys.exit('restore failed')
    open(OUT+name+'.rc','w').write(str(r.returncode)+'\n')
