import fs from 'node:fs'
for (const f of ['workflows/34-session-fix.js','workflows/53-session-batch.js']) {
  const src = fs.readFileSync(f,'utf8').replace('export const meta','const meta')
  const calls=[]
  const agent = async (p,o)=>{ calls.push([o&&o.label,p]); return o&&o.schema&&JSON.stringify(o.schema).includes('ready-for-check') ? {item:'X',status:'ready-for-check',files:[],landed_record:'',tests:{passed:1,failed:0},gates:[],choices_rows:[],notes:[]} : {item:'X',verdict:'pass',report:'r',failing_lines:[],edits:[],tests:{},files_changed:[],deviations:[],rows:[]} }
  const args = f.includes('34') ? {id:'M0-c-01',briefs:'/tmp/b.json',from:9,maxRounds:3,next:14} : {lane:'session/x-1',brief:'/tmp/b.md',tree:'/t',base:'/b',scratch:'/s',near:'a b',workers:2}
  try { const fn = new (Object.getPrototypeOf(async function(){}).constructor)('agent','parallel','pipeline','phase','log','args','budget','workflow',src)
    await fn(agent, async t=>Promise.all(t.map(x=>x())), async()=>[], ()=>{}, ()=>{}, args, {total:null}, async()=>null)
  } catch(e) { console.log(f,'THREW',e.message.slice(0,200)) }
  console.log(f, calls.length, calls.map(c=>[c[0], /J883/.test(c[1]), (c[1].match(/"\$\{D:\?\}"\/name/)||['-'])[0]]))
}
