import { bankPoints, easeBends } from '/home/user/maps-architecture/plat/packages/site/src/hydro/ease.ts';
import { firstSelfTouch } from '/home/user/maps-architecture/plat/packages/site/src/hydro/course.ts';
import { readFileSync } from 'node:fs';
const [id, which] = process.argv.slice(2);
for (const t of ['B', 'T']) for (const p of [0, 1]) for (const l of readFileSync(`c400-${t}-${p}.jsonl`, 'utf8').split('\n')) if (l.includes(`"id":"${id}"`)) {
  const d = JSON.parse(l); const c = d.course[0].map(([x, y]: number[]) => ({ x, y })); const w = d.widths[0]; const h = d.frame[0]; const sees = (q: any) => Math.abs(q.x) <= h && Math.abs(q.y) <= h;
  console.log(t, 'attempt', d.rivers[0].attempt, 'cut', d.rivers[0].maxCarveCm, 'points', bankPoints(c, w, sees).map((q) => [Math.round(q.arc / 100), q.cos.toFixed(2)]).join(' '), 'below 0.1', bankPoints(c, w, sees, 0.1).map((q) => [Math.round(q.arc / 100), q.cos.toFixed(3)]).join(' '));
  const e = easeBends(c, w, sees, (k) => firstSelfTouch(k, 1500) === null); console.log('   easing with the touch alone', e.eased, e.left); const f = easeBends(c, w, sees, () => true); console.log('   with nothing', f.eased, f.left);
}
