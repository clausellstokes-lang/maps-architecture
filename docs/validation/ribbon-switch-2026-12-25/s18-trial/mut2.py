import subprocess,re,os
T='/home/user/maps-scratch/s18-trial2/plat/'; G=T+'packages/layout/src/growth/'; S=T+'packages/layout/test/growth/s5ab/'
B=open(G+'boundary.ts').read(); M=open(G+'mainRoads.ts').read(); t=open(S+'thin-ends.test.ts').read()
m={
'20 none':('b',None,None),
'21 the rule left out':('b',"dist[u] = Math.max(dist[u], beside[u]);","dist[u] = dist[u];"),
'22 a node past the reach let back':('b',"dist[u] = Math.max(dist[u], beside[u]);","dist[u] = beside[u];"),
'23 the chain not carried on (a road node asked by its own side nodes alone)':('b',"if (by[u] >= 0) beside[by[u]]","if (by[u] >= 0 && onRoad[u] === 0) beside[by[u]]"),
'24 the last side node for the first':('b',"Math.min(beside[by[u]], dist[u])","Math.max(beside[by[u]] === Infinity ? 0 : beside[by[u]], dist[u])"),
'25 the way\'s own length':('m',"  return Math.max(0, Math.floor(Math.sqrt(d2(points[first], last))","  let way = 0;\n  for (let i = nodes.indexOf(first) + 1; i < nodes.length; i += 1) way += Math.sqrt(d2(points[nodes[i - 1]], points[nodes[i]]));\n  return Math.max(0, Math.floor(way"),
'26 no margin':('m',"EDGE_CLEAR_CM = 10_000","EDGE_CLEAR_CM = 0"),
'27 every course bounded':('m',"return Infinity;\n  return Math.max(0, Math.floor","return 0;\n  return Math.max(0, Math.floor"),
'28 a reach under nought':('m',"Math.max(0, Math.floor(Math.sqrt(d2(points[first]","Math.max(-Infinity, Math.floor(Math.sqrt(d2(points[first]"),
}
fs=[];made=[]
for k,(w,a,b) in m.items():
    i=k.split()[0]; s=B if w=='b' else M
    if a: assert s.count(a)==1,(k,s.count(a)); s=s.replace(a,b)
    p=G+f'zmut{i}.ts'; open(p,'w').write(s); q=S+f'zmut{i}.test.ts'; made+=[p,q]; fs.append(q[len(T):])
    open(q,'w').write(t.replace('growth/boundary.js' if w=='b' else 'growth/mainRoads.js',f'growth/zmut{i}.js'))
o=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=2',*fs],cwd=T,capture_output=True,text=True).stdout
cur=None;d={}
for l in re.sub(r'\x1b\[[0-9;]*m','',o).split('\n'):
    x=re.search(r'zmut(\d+)\.test\.ts \(',l)
    if x: cur=x[1]; continue
    if '×' in l and cur: d.setdefault(cur,[]).append(l.strip()[2:90])
for k in m: print(k,'->',d.get(k.split()[0]))
print(o[-300:] if 'Tests' in o else o[-1500:])
for p in made: os.remove(p)
