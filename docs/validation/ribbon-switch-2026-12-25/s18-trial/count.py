"""count.py <raw A> <raw B>: groups, their land, last-stage land, walls, gates and earlier roads by town; refused; lanes over 30 m by town."""
import sys,json,glob,os,hashlib,statistics as st
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
def load(d): return {os.path.basename(f)[:-6]:json.loads(open(f).readline()) for f in glob.glob(d+'/*.jsonl')}
A,B=load(sys.argv[1]),load(sys.argv[2]); N=sorted(set(A)&set(B)); print('towns',len(A),len(B),len(N))
def dig(r,early=True):
    k=max([s['k'] for s in r['stages']] or [0])
    return hashlib.md5(json.dumps([r['walls'],r['gatesAll'],r['water'],[w for w in r['ways'] if w['stage']<k],[(s['k'],s.get('outline')) for s in r['stages'][:-1]]],sort_keys=True).encode()).hexdigest()
def grp(r): 
    l=r['loose'][-1]; 
    # rings that stand apart, land of all; clusters joined to the edge keep their land
    return len(l['rings']),(l['cm2'] or 0)/1e8
tot=[[0,0.0],[0,0.0]]; moved=[]; fewer=[]; shares=[[],[]]; bad=[]
for n in N:
    a,b=A[n],B[n]
    if 'walls' not in a or 'walls' not in b: bad.append((n,a.get('thrown'),b.get('thrown'))); continue
    for i,r in enumerate((a,b)):
        g=grp(r); tot[i][0]+=g[0]; tot[i][1]+=g[1]
        s=r['stages'][-1]; ask=s['askHa']
        if ask: shares[i].append(g[1])
    ga,gb=grp(a),grp(b)
    if gb[0]!=ga[0]: fewer.append((n,ga[0],gb[0]))
    if dig(a)!=dig(b): moved.append(n)
print('groups, ha',tot,'ha a town, middle',[round(st.median(x),2) for x in shares],[(round(min(x),2),round(max(x),2)) for x in shares])
print('groups differ',fewer); print('walls/gates/earlier moved',moved); print('no map',bad)
same=[n for n in N if json.dumps(A[n].get('disRings'))==json.dumps(B[n].get('disRings'))]; print('towns wholly the same quarters',len(same))
for i,X in enumerate((A,B)): print('log',[ (n,X[n]['log']) for n in N if X[n].get('log')][:9],'failures',sum(X[n].get('failures') or 0 for n in N),'warnings',sum(X[n].get('warnings') or 0 for n in N),'rows',sum(len(X[n].get('rows') or []) for n in N),'roads last',sum(len(X[n]['stages'][-1]['roads']) for n in N if X[n].get('stages')),'unserved',sum(len(X[n]['stages'][-1]['unserved']) for n in N if X[n].get('stages')))
