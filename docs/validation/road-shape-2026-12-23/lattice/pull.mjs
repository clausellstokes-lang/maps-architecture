import {S,id,lattice,grainOf,weights,path,resample,near,rngOf} from './grain.mjs';
const R3=Math.sqrt(3);
// the true cost of a straight piece over the land, sampled each 12.5 m
const piece=(g,k,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(l/12.5));let s=0;for(let i=0;i<n;i++){const t=(i+0.5)/n,th=g(a[0]+t*dx,a[1]+t*dy),q=(-Math.sin(th)*dx+Math.cos(th)*dy)/l;s+=1+k*q*q;}return s*l/n;};
// a course over a chosen part of the path's own nodes: least true cost, pieces of at most M steps, `turn` metres a corner so that it does not split for nothing
function pull(p,g,k,M,turn){const n=p.length,D=new Float64Array(n).fill(Infinity),P=new Int32Array(n).fill(-1);D[0]=0;for(let j=1;j<n;j++)for(let i=Math.max(0,j-M);i<j;i++){const c=D[i]+piece(g,k,p[i],p[j])+turn;if(c<D[j]){D[j]=c;P[j]=i;}}const o=[];for(let v=n-1;v!==-1;v=P[v])o.push(p[v]);return o.reverse();}
const [s0,s1]=[+process.argv[2],+process.argv[3]];const forms=[['none',0,0],['pull 6',6,2],['pull 12',12,2],['pull 20',20,2],['pull 12 twice',12,2]];const R=new Map(forms.map(f=>[f[0],{d:[],l:[],s:[],c:[],m:[]}]));const k=2;
for(let sd=s0;sd<s1;sd++){const rnd=rngOf(sd*7919+1),L=lattice(rnd),g=grainOf(rnd),G=weights(L,g,'six',k);
 for(let q=0;q<9;q++){const t=(sd*7+q*40+40*rnd())*Math.PI/180,x=1700*Math.cos(t),y=1700*Math.sin(t),r=Math.round(y/(S*R3/2)),c=Math.round(x/S-0.5*(r&1));const p0=path(G,id(0,0),id(r,c)).map(v=>[L.X[v],L.Y[v]]);
  let base=0;for(let i=1;i<p0.length;i++)base+=piece(g,k,p0[i-1],p0[i]);
  for(const [n,M,turn] of forms){let p=M?pull(p0,g,k,M,turn):p0;if(n.endsWith('twice'))p=pull(resample(p,25).concat([p[p.length-1]]),g,k,M,turn);const A=R.get(n),h=resample(p,10);for(let i=0;i+11<h.length;i+=2){let a=Math.atan2(h[i+11][1]-h[i][1],h[i+11][0]-h[i][0])*180/Math.PI;a=((a%180)+180)%180;A.d.push(near(a)?1:0);}
   let len=0,cost=0;for(let i=1;i<p.length;i++){len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);cost+=piece(g,k,p[i-1],p[i]);}const e=p[p.length-1],cc=Math.hypot(e[0]-p[0][0],e[1]-p[0][1]);A.l.push(len/cc);A.c.push(cost/base);A.s.push(Math.max(...p.map(z=>Math.abs((z[0]-p[0][0])*-(e[1]-p[0][1])/cc+(z[1]-p[0][1])*(e[0]-p[0][0])/cc)))/cc);
   let mv=0;for(const z of resample(p,25)){let b=1e9;for(const w of p0)b=Math.min(b,Math.hypot(w[0]-z[0],w[1]-z[1]));mv=Math.max(mv,b);}A.m.push(mv);}}}
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],mean=a=>a.reduce((x,y)=>x+y,0)/a.length;for(const [n,A] of R)console.log(n.padEnd(14),'near an axis',mean(A.d).toFixed(2),'| detour',med(A.l).toFixed(3),'| swing',med(A.s).toFixed(3),'| true cost against the path',med(A.c).toFixed(3),'| farthest from the path, m: median',med(A.m).toFixed(0),'max',Math.max(...A.m).toFixed(0));
