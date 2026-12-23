const fs=require("fs");const c={},f={},ex={};let n=0,err=0;
for(const l of fs.readFileSync(process.argv[2],"utf8").trim().split("\n")){const r=JSON.parse(l);n++;if(!r.ok){err++;(ex.err??=[]).push(r.id+" "+(r.err||r.threw));continue}
 for(const d of r.dropped){const w=r.fallbacks.filter(x=>x.id===d.id&&!x.why.startsWith("a part")).map(x=>x.why).join(" | ")||"(at commit?)";const k=d.reason+" :: "+(d.id.split(":")[1])+" :: "+w;c[k]=(c[k]||0)+1;(ex[k]??=[]).push(r.id);const g=r.id.split(" ")[0];f[g]=(f[g]||0)+1}}
console.log("runs",n,"err",err,(ex.err||[]).slice(0,3));console.log(f);for(const[k,v]of Object.entries(c).sort((a,b)=>b[1]-a[1]))console.log(v,k,"e.g.",ex[k].slice(0,3).join("; "))
