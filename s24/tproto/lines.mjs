// node lines.mjs profile bundle root N : self time by source line of the bundle, below a frame
import fs from 'node:fs';const p=JSON.parse(fs.readFileSync(process.argv[2]));const src=fs.readFileSync(process.argv[3],'utf8').split('\n');const root=process.argv[4];const N=+process.argv[5]||25;
const id=new Map(p.nodes.map(n=>[n.id,n]));const par=new Map();for(const n of p.nodes)for(const c of n.children??[])par.set(c,n.id);
const memo=new Map();const inR=x=>{if(x===undefined)return false;if(memo.has(x))return memo.get(x);const r=id.get(x).callFrame.functionName.replace(/\d+$/,'')===root||inR(par.get(x));memo.set(x,r);return r};
const T=new Map();let tot=0;const per=p.timeDeltas.reduce((a,b)=>a+b,0)/p.samples.length/1000;for(const n of p.nodes){if(!inR(n.id))continue;for(const t of n.positionTicks??[]){const k=t.line;T.set(k,(T.get(k)??0)+t.ticks*per);tot+=t.ticks*per}}
console.log(root,tot.toFixed(0),'ms');for(const[l,t]of[...T].sort((a,b)=>b[1]-a[1]).slice(0,N))console.log(t.toFixed(1).padStart(6),l,src[l-1].trim().slice(0,130));
