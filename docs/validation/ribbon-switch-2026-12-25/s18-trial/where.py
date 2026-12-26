import sys,glob,os,re,subprocess
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
from geom import Town,read
from shapely.geometry import Point
from shapely.ops import unary_union
S='/home/user/maps-architecture/tools/session/towns/sheet.py'
for d in ('base','trial'):
    c={}
    for f in sorted(glob.glob(f'ten-{d}/*.jsonl')):
        n=os.path.basename(f)[:-6]; t=Town(read(f),n); own=unary_union(t.loose); wall=t.walls[-1].area
        for l in subprocess.run(['python3',S,'--town',n,f'ten-{d}-sheet'],capture_output=True,text=True).stdout.split('\n'):
            m=re.search(r'^\s*(11a|11b|13t) .*at \((-?\d+), (-?\d+)\): (.*)',l)
            if not m: continue
            p=Point(int(m[2]),int(m[3])); k='group' if own.distance(p)<5 else 'inside the wall' if wall.contains(p) else 'suburb'
            c[(m[1],k)]=c.get((m[1],k),0)+1
            if m[1] in('11a','11b') and '11a' : print(d,n,m[1],k,m[2],m[3],m[4][:70]) if m[1]=='11b' or float(re.findall(r'[\d.]+',m[4])[0])>0.25 else None
    print(d,sorted(c.items()))
