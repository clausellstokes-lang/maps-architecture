// replay.mts <tree> <file with trace lines> : replays; prints problems and shape rows after each step
import { readFileSync } from 'node:fs';
const [tree, file] = process.argv.slice(2); const W = `/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const A = await import(`${W}/src/arena/index.ts`), TX = await import(`${W}/src/tx/index.ts`), IC = await import(`${W}/src/insert/insertChain.ts`), IO = await import(`${W}/src/io/index.ts`), I = await import(`${W}/src/invariants/index.ts`), WP = await import(`${W}/src/warp/index.ts`), T = await import(`${W}/test/tx/support.ts`);
const p = T.framed(); const go = (l: number, f: any) => { try { const x = TX.tx(p, T.spec(l, { rederivesFrom: 0 }), f); return x.ok ? 'ok' : `REF ${x.code} ${x.detail.slice(0, 160)}`; } catch (e: any) { return 'THROW ' + e.message.slice(0, 160); } };
for (const ln of readFileSync(file, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
  const [op, a, b, c, d] = ln.split(' '); let r = '?'; const nn = (z: string) => z.split(',').map(Number);
  if (op === 'put') { const [e, role] = a.split('/'); r = go(+b[1], (o: any) => IC.insertChain(o, JSON.parse(c).map(([x, y]: number[]) => T.pt(x, y)), [{ role, entity: e }], 'mandatory')); }
  if (op === 'drop') { const [e, role] = a.split('/'); r = go(+b[1], (o: any) => TX.removeEdges(o, { role, entity: e })); }
  const ref = (e: string, role: string) => ({ chain: { role, entity: e }, from: T.pt(nn(c)[0], nn(c)[1]), to: T.pt(nn(d)[0], nn(d)[1]) });
  if (op === 'stretch') { const [e, role] = a.split('/'); r = go(+b[1], (o: any) => TX.removeEdges(o, ref(e, role))); }
  if (op === 'rekey') { const [e, to] = a.split('>'); r = go(+b[1], (o: any) => TX.retypeEdges(o, ref(e, process.env.ROLE ?? 'invisible'), [], [], { from: e, to })); }
  if (op === 'clearFiner') { const l = +a[1]; const F: number[] = []; for (let f = 0; f < p.slots.face[l].top; f++) if (A.isFaceLive(p, l, f)) F.push(f); r = go(l, (o: any) => { const z = TX.setOwner(o, F, 'blk'); return z.ok ? TX.clearFiner(o, { owner: 'blk', level: l }, l) : z; }); }
  if (op === 'warp') { const D = nn(b), v = nn(ln.split(' ')[4]), h = +ln.split(' ')[5].slice(1); r = go(+a[1], (o: any) => WP.warp(o, { displacement: () => ({ x: D[0], y: D[1] }) }, +a[1], [T.pt(v[0] - h, v[1] - h), T.pt(v[0] + h, v[1] - h), T.pt(v[0] + h, v[1] + h), T.pt(v[0] - h, v[1] + h)])); }
  const pr = [...T.allProblems(p), ...I.hardProblems(I.checkCI(p)).map(String)]; let sh = ''; if (process.env.V) sh = T.contentPrint(p).split('\n').filter((x: string) => x.startsWith('v ') && !/ (0|4000),(0|4000) /.test(x)).join('\n     ');
  console.log(ln, '=>', r, pr.length ? pr[0] : '', sh ? '\n     ' + sh : '');
}
