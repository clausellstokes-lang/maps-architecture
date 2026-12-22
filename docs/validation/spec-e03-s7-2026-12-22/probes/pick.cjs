const fs=require("fs");const mv=(dir)=>{const a=[];for(const f of fs.readdirSync(dir))for(const l of fs.readFileSync(dir+"/"+f,"utf8").trim().split("\n")){let r;try{r=JSON.parse(l)}catch{continue}if(typeof r.r1==="string"||r.same)continue;a.push({id:r.id,kind:typeof r.r0==="string"?"slow":"cut"})}return a};
// evenly over the sorted list, kinds as they fall
const pick=(a,n)=>{a.sort((x,y)=>x.id<y.id?-1:1);const o=[];for(let i=0;i<n;i++)o.push(a[Math.floor((i+0.5)*a.length/n)]);return o};
const T=mv("segt"),C=mv("seg");console.log("test movers",T.length,"of 160, cut",T.filter(x=>x.kind==="cut").length,"city movers",C.length,"cut",C.filter(x=>x.kind==="cut").length);
const t=pick(T,30),c=pick(C,20);fs.writeFileSync("towns.txt",[...t.map(x=>x.id+" test"),...c.map(x=>x.id+" city")].flatMap(s=>["0 "+s,"1 "+s]).join("\n")+"\n");console.log(t.map(x=>x.id+":"+x.kind).join(", "));console.log(c.map(x=>x.id+":"+x.kind).join(", "));
