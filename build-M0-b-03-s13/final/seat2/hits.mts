import { readFileSync } from 'node:fs';
import { loadDenyList, loadAllows, allows, checkTexts, fileTexts, readModeOf } from '/home/user/maps-architecture/plat/packages/testkit/src/scanner/index.ts';
const R='/home/user/maps-architecture/plat/';
const list=loadDenyList(R+'packages/testkit/baselines/denylist.json','d'); const al=loadAllows(R+'packages/testkit/baselines/denylist-allow.json','a');
for (const rel of process.argv.slice(2)) { const t=fileTexts(rel, readModeOf(rel) as never, readFileSync(R+rel)); if(!t) {console.log('no text',rel);continue;}
  for (const f of checkTexts(rel,t,list)) if (!al.some((a)=>allows(a,f))) console.log(rel,f.hit.line,f.hit.check,f.hit.list??'',':',f.key); }
