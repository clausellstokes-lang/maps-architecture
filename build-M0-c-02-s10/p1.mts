const R = '/home/user/maps-architecture/plat/packages/';
const { buffer } = await import(R + 'kernel/src/index.ts') as any;
const M=(l:number[][])=>l.map(([x,y])=>({x:x*100,y:y*100}));
const a2=(r:any[])=>{let s=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length];s+=a.x*b.y-b.x*a.y});return s/2/1e4};
const T:Record<string,number[][]>={
 square:[[-100,-100],[100,-100],[100,100],[-100,100]],
 bay:[[-200,-200],[200,-200],[200,200],[10,200],[10,150],[60,150],[60,50],[-60,50],[-60,150],[-10,150],[-10,200],[-200,200]],
 smallbay:[[-200,-200],[200,-200],[200,200],[5,200],[5,150],[12,150],[12,130],[-12,130],[-12,150],[-5,150],[-5,200],[-200,200]],
 hour:[[-100,-100],[-5,-100],[-5,-8],[5,-8],[5,-100],[100,-100],[100,100],[5,100],[5,8],[-5,8],[-5,100],[-100,100]].map(([x,y])=>[x*1,y]),
 waist:[[-200,-50],[-20,-50],[-20,-6],[20,-6],[20,-50],[200,-50],[200,50],[20,50],[20,6],[-20,6],[-20,50],[-200,50]],
};
for(const [n,l] of Object.entries(T)) for(const w of [800,1500]) { const p=M(l); const r=buffer([[...p,p[0]]],w,'round','round',{by:'exact'}); console.log(n,w,r.ok?r.value.map((q:any)=>q.length+':'+a2(q).toFixed(1)).join(' '):r.code+' '+r.detail); }
