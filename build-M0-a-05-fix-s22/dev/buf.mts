import { readFileSync } from 'node:fs';
const K: any = await import(process.env.TREE + '/packages/kernel/src/index.ts');
const area = (rs: any) => rs.reduce((s: number, r: any) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p.x * q.y - q.x * p.y; } return s + a / 2; }, 0);
for (const f of ['case0', 'case2-7']) { const c = JSON.parse(readFileSync(`/home/user/maps-architecture/docs/validation/gate-route-2026-12-25/${f}.json`, 'utf8')); let at = 0; const w = c.chains.map((k: any) => k.length); const flat = w.reduce((a: number, b: number) => a + b, 0);
  for (const by of [undefined, 'overlay', 'exact']) for (const ws of [c.w]) { let r: any; try { r = K.buffer(c.chains, ws, c.joins, c.ends, { by }); } catch (e) { r = { ok: false, code: 'throw', detail: String(e) }; } console.log(f, by ?? 'default', flat, ws.length, r.ok ? area(r.value) : `${r.code} ${r.detail.slice(0, 120)}`); } }
