const fs=require("fs");const c={},todo=[];let land=[0,0,0],water=[0,0,0],corner=[],none=[];
for(const f of fs.readdirSync("fc"))for(const l of fs.readFileSync("fc/"+f,"utf8").trim().split("\n")){const r=JSON.parse(l);const k=r.none!==undefined?"none":r.fast||"ok";c[k]=(c[k]||0)+1;if(r.none!==undefined)none.push(r.id+": "+r.none);
 if(r.fast)todo.push({id:r.id,file:"/home/user/maps-scratch/fl/cap/"+f});if(r.best){const b=r.best.d<100?0:r.best.d<150?1:2;(r.best.k==="land"?land:water)[b]++}
 for(const q of r.corners||[])corner.push([r.id,q.ang,q.on,q.v.x,q.v.y])}
console.log(c,none.slice(0,6));console.log("best strip <100,<150,<200 land",land,"water",water);corner.sort((a,b)=>a[1]-b[1]);console.log("corners",corner.length,"<1",corner.filter(q=>q[1]<1).length,"1-1.2",corner.filter(q=>q[1]>=1&&q[1]<1.2).length,"1-5",corner.filter(q=>q[1]>=1&&q[1]<5).length);console.log(corner.filter(q=>q[1]<1.6).map(String).join("\n"));
// cheap first is no matter: write the kernel list
fs.writeFileSync("todo.json",JSON.stringify(todo));console.log("kernel path",todo.length);
