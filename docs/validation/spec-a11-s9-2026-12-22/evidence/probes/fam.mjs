// fam.mjs <kind> <seed> <secs> <outprefix> [kdir] : adversarial families; service outcome, minimum vertex-edge clearance and angle, dump of what the fine reading rescued
import { writeFileSync, appendFileSync } from 'node:fs';
import { kernelAt, SRC } from '../probe-s9/lib.mjs';
import { mulberry } from '../probe-s9/stress.mjs';
const [kind,seedA,secs,out,kd='skeleton']=process.argv.slice(2);
const K=await kernelAt(process.cwd()+'/packages/kernel/src/'+kd), H=await kernelAt(SRC);
const r=mulberry(Number(seedA)*7919+13);const U=(a,b)=>a+r()*(b-a),logU=(a,b)=>Math.exp(U(Math.log(a),Math.log(b))),I=(a,b)=>a+Math.floor(r()*(b-a+1));
const R=([x,y],o)=>({x:Math.round(o[0]+x*o[2]-y*o[3]),y:Math.round(o[1]+x*o[3]+y*o[2])});
const place=(rings,big)=>{const s=big?6_000_000:400_000;const a=U(0,2*Math.PI);const o=[U(-s,s),U(-s,s),Math.cos(a),Math.sin(a)];const q=rings.map(g=>g.map(p=>R(p,o)));for(const g of q)for(const p of g)if(Math.abs(p.x)>8388607||Math.abs(p.y)>8388607)return null;return q;};
function off(line,w,rev){const o=[];for(let i=0;i<line.length;i++){const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],c=line[i];let n0,n1;const nm=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);return[-(q[1]-p[1])/d,(q[0]-p[0])/d];};if(i===0)n0=n1=nm(c,b);else if(i===line.length-1)n0=n1=nm(a,c);else{n0=nm(a,c);n1=nm(c,b);}const mx=n0[0]+n1[0],my=n0[1]+n1[1],k=2/(mx*mx+my*my);const ww=typeof w==='function'?w(i):w;o.push([c[0]+mx*k*ww,c[1]+my*k*ww]);}return rev?o.reverse():o;}
function course(n,step,bend){let x=0,y=0,a=0;const l=[[0,0]];for(let i=0;i<n;i++){a+=U(-bend,bend);a*=0.8;const s=step*U(0.3,1.7);x+=s*Math.cos(a);y+=s*Math.sin(a);l.push([x,y]);}return l;}
const F={
 channel(){const n=I(10,120),w=logU(60,6000),step=w*U(1.2,12);const l=course(n,step,U(0.001,0.5));return[[...off(l,-w),...off(l,w,true)]];},
 taper(){const n=I(10,120),w=logU(200,6000),step=w*U(1.5,12);const l=course(n,step,U(0.0001,0.3));const t=U(-0.002,0.002);return[[...off(l,i=>-w*(1+t*i)),...off(l,i=>w*(1+t*i),true)]];},
 straight(){const n=I(4,60),w=logU(100,6000),L=logU(20*w,900*w);const l=[];for(let i=0;i<=n;i++)l.push([L*i/n+(i&&i<n?U(-.3,.3)*L/n:0),U(-1,1)*logU(0.5,w*0.05)]);return[[...off(l,-w),...off(l,w,true)]];},
 islands(){const n=I(8,60),w=logU(400,8000),step=w*U(2,6);const l=course(n,step,U(0.001,0.25));const rings=[[...off(l,-w),...off(l,w,true)]];for(let i=1;i+3<n;i+=I(3,6)){const m=I(2,Math.min(3,n-i-1));const s=l.slice(i,i+m);const iw=w*U(0.05,0.7);if(s.length<2)continue;rings.push([...off(s,-iw),...off(s,iw,true)].reverse());if(r()<.4)break;}return rings;},
 close(){const n=I(8,40),w=logU(400,8000),step=w*U(2,6);const l=course(n,step,U(0.001,0.15));const rings=[[...off(l,-w),...off(l,w,true)]];const g=logU(28,80);for(let i=1;i+3<n;i+=I(3,6)){const s=l.slice(i,i+2);rings.push([...off(s,-(w-g)),...off(s,w*U(-0.6,0.6),true)].reverse());}return rings;},
 grid(){const k=I(2,5),m=I(2,5),a=2*I(20,process.env.G?4000:300),g=2*I(20,process.env.G?4000:400);const t=[[3,4],[5,12],[8,15],[7,24],[1,0],[20,21]][I(0,5)];const H=[];const P=a+g;const f=(x,y)=>[x*t[0]-y*t[1],x*t[1]+y*t[0]];H.push([f(-g,-g),f(k*P,-g),f(k*P,m*P),f(-g,m*P)]);for(let i=0;i<k;i++)for(let j=0;j<m;j++)H.push([f(i*P,j*P),f(i*P,j*P+a),f(i*P+a,j*P+a),f(i*P+a,j*P)]);const o=[I(-1e6,1e6),I(-1e6,1e6)];return{exact:H.map(q=>q.map(([x,y])=>({x:x+o[0],y:y+o[1]})))};},
 comb(){const m=I(3,14),w=logU(60,3000),d=logU(2000,60000),x=[];const ring=[[0,0]];let cx=0;const base=logU(300,8000);const top=[];for(let i=0;i<m;i++){const a=w*U(.5,1.5),b=w*U(.5,1.5);const dd=d*U(.4,1),sl=U(-.3,.3)*Math.min(a,b);cx+=a;top.push([cx,base]);top.push([cx+b*.5+sl-b*.35,base+dd],[cx+b*.5+sl+b*.35,base+dd]);cx+=b;top.push([cx,base]);}cx+=w;return[[[0,0],[cx,0],[cx,base],...top.reverse(),[0,base]]];},
 multi2(){const W=logU(8000,150000),H=logU(8000,150000),lim=.4*Math.min(W,H);const S=[[W,([x,y])=>[x,H+y]],[H,([x,y])=>[-y,x]],[W,([x,y])=>[W-x,-y]],[H,([x,y])=>[W+y,H-x]]];const ring=[];for(const[s,mp]of S){ring.push(mp([s,0]));const k=I(1,4);for(let i=k-1;i>=0;i--){if(r()<.25)continue;const at=(i+.5)/k*s,th=U(5.1,12)*Math.PI/180,up=r()<.4,d=up?logU(600,60000):U(.2,1)*lim,hw=d*Math.tan(th/2);if(hw>.3*s/k)continue;const sk=U(-.4,.4)*d*.5;ring.push(mp([at+hw,0]),mp([at+sk*(Math.abs(sk)<.3*s/k?1:0),up?d:-d]),mp([at-hw,0]));}}return[ring];},
};
Object.assign(F,{
 opp(){const W=logU(3000,60000),H=logU(3000,60000);const x=W*U(.3,.7),e=I(-4,4)*(r()<.5?1:U(0,1)),gap=H*logU(0.0005,0.3);const n=(d)=>{const th=U(5.1,25)*Math.PI/180;return d*Math.tan(th/2);};const d1=(H-gap)*U(.3,.7),d2=H-gap-d1,h1=n(d1),h2=n(d2),s1=r()<.5?0:U(-.3,.3)*h1;return[[[0,0],[x+e+s1-h1,0],[x+e,d1],[x+e+s1+h1,0],[W,0],[W,H],[x+h2,H],[x,H-d2],[x-h2,H],[0,H]]];},
 conv(){const m=I(3,9),Ro=logU(2000,80000),ri=Ro*logU(0.002,.5),ring=[];const a0=U(0,6.28);const th=U(5.1,16)*Math.PI/180;const jit=r()<.5?0:logU(.5,6);for(let i=0;i<m;i++){const a=a0+2*Math.PI*i/m,d=Ro-ri,h=Math.min(d*Math.tan(th/2),Ro*Math.sin(Math.PI/m)*.45);const c=Math.cos(a),s=Math.sin(a);const q=(u,v)=>[u*c-v*s,u*s+v*c];ring.push(q(Ro,-h),[...q(ri,0)].map(z=>z+U(-jit,jit)),q(Ro,h));const b=a+Math.PI/m;if(r()<.7)ring.push([Ro*1.2*Math.cos(b),Ro*1.2*Math.sin(b)]);}return[ring];},
 wide(){const m=I(3,8),Ro=logU(2000,60000),ri=Ro*logU(0.005,.5),ring=[],a0=U(0,6.28);const jit=r()<.5?0:logU(.5,6);for(let i=0;i<m;i++){const a=a0+2*Math.PI*i/m,d=Ro-ri,h=Math.min(d*Math.tan(U(20,110)*Math.PI/360),Ro*Math.sin(Math.PI/m)*.8);const c=Math.cos(a),s=Math.sin(a);const q=(u,v)=>[u*c-v*s,u*s+v*c];ring.push(q(Ro,-h),[...q(ri,0)].map(z=>z+U(-jit,jit)),q(Ro,h));}return[ring];},
 square(){const w=logU(1500,12000),m=I(3,6),ring=[],a0=U(0,6.28),L=w*U(2,8),sw=w*U(.05,.3);for(let i=0;i<m;i++){const a=a0+2*Math.PI*i/m+U(-.02,.02),c=Math.cos(a),s=Math.sin(a);const q=(u,v)=>[u*c-v*s,u*s+v*c];ring.push(q(w,-sw),q(L,-sw),q(L,sw),q(w,sw));}return[ring];},
 tee(){const W=logU(3000,60000),H=logU(3000,60000);const x=W*U(.4,.6),gap=H*U(.05,.5),d=H-gap;const h=d*Math.tan(U(5.1,20)*Math.PI/360);const k=I(1,3);const top=[];for(let i=0;i<k;i++){const y=H+0*i;const dd=gap*U(.2,.6),hh=dd*Math.tan(U(5.1,30)*Math.PI/360);const at=x+U(-1,1)*(k===1?U(0,3):W*.2)+(i-(k-1)/2)*W*.15;top.push([at+hh,H],[at,H-dd],[at-hh,H]);}top.sort((a,b)=>b[0]-a[0]);return[[[0,0],[x-h,0],[x,d],[x+h,0],[W,0],[W,H],...top,[0,H]]];},
});
const seg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);};
function clearance(rs){let m=1e18;for(const g of rs)for(let i=0;i<g.length;i++)for(const h of rs)for(let j=0;j<h.length;j++){const k=(j+1)%h.length;if(g===h&&(i===j||i===k))continue;m=Math.min(m,seg(g[i],h[j],h[k]));}return m;}
const t={kind,n:0,out:{},head:{},viaFine:0,wrongLaw:0,maxLaw:0};writeFileSync(out,'');writeFileSync(out+'.lost','');const T=performance.now();
let i=0;while(performance.now()-T<secs*1000){i++;let g=F[kind]();let rs=g.exact??place(g,r()<.3);if(!rs)continue;t.n++;
 let fin=0;const v=K.runSkeleton(rs,'spine',{},{finished:()=>{fin++}}).value;const c=v.kind==='skeleton'?'ok':v.cause.code==='validator'?'validator.'+v.cause.check:v.cause.code+'.'+(v.cause.refusal??'');t.out[c]=(t.out[c]??0)+1;
 if(c.startsWith('contract'))continue;
 const h=H.skeleton(rs,'spine').value;const hc=h.kind==='skeleton'?'ok':h.cause.code;t.head[hc]=(t.head[hc]??0)+1;
 if(h.kind==='skeleton'&&JSON.stringify(h)!==JSON.stringify(v))t.moved=(t.moved??0)+1;
 if(hc!=='ok'){const p=K.prepareRings(rs,'spine').value;t.maxLaw=Math.max(t.maxLaw,v.events/K.skeletonEventLimit(p.n,p.r));}
 const id=`${kind}-${seedA}#${i}`;
 if(v.kind==='skeleton'){if(hc!=='ok'||(process.env.ALL&&r()<Number(process.env.ALL))){if(hc!=='ok')t.viaFine++;appendFileSync(out,JSON.stringify({id,via:hc,cl:clearance(rs),rings:v.rings.map(q=>q.map(p=>[p.x,p.y])),nodes:v.nodes.map(q=>[q.x,q.y,q.t]),arcs:v.arcs.map(e=>[e.a,e.b,e.left,e.right])})+'\n');}}
 else{appendFileSync(out+'.lost',JSON.stringify({id,faces:[rs.map(q=>q.map(p=>[p.x,p.y]))]})+'\n');console.log('LOST',id,c,v.cause.detail??'','n',rs.map(q=>q.length).join('+'),'clearance',clearance(rs).toFixed(2));}
}
console.log(JSON.stringify(t));
