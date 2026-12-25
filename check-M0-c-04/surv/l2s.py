# apply | restore the L2s mutant (the forked course not calmed) in a mirror
import sys,shutil,subprocess
S='/home/user/maps-architecture/plat/'; M=sys.argv[2]; MR='packages/layout/src/growth/mainRoads.ts'
A="    const { nodes, middles } = atEdge(calmed(atEdge(course, 1), outside, -1, -1), 1);"; B="    const { nodes, middles } = atEdge(course, 1);"
if sys.argv[1]=='apply':
    s=open(M+MR).read()
    if s.count(A)!=1: sys.exit('BAD')
    open(M+MR,'w').write(s.replace(A,B))
else:
    shutil.copyfile(S+MR,M+MR); sys.exit(subprocess.run(['cmp','-s',S+MR,M+MR]).returncode)
