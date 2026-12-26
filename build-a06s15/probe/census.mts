// census.mts <tree> <family> <from> <to> <outfile>: the registered families of test/tx/fuzz.test.ts and their wide forms (S6 to S13's golden):
// one line a batch: committed or the refusal's text, a hash of the arena and of the record, and the seats of the batch
import { createHash } from 'node:crypto'; import { writeFileSync } from 'node:fs';
const [, , tree, fam, FROM, TO, OUT] = process.argv; const W = ({ base: '/home/user/maps-scratch/waves/build-a06s15/base/plat', tree: '/home/user/maps-architecture/plat' } as any)[tree] + '/packages/kernel';
const G: any = await import(`${W}/test/tx/fuzzgen.ts`), T: any = await import(`${W}/test/tx/support.ts`), TX: any = await import(`${W}/src/tx/index.ts`);
const D = G.DEFAULT_MIX, A = G.ALONG_MIX, H = { way: 0.2, lane: 0.3, along: 0.25 }, L = { way: 0.25, lane: 0.5 }, M = 15_485_863;
const seqs: [string, number, number, any][] = []; const span = (n: string, mult: number, steps: number, mix: any) => { for (let s = +FROM; s <= +TO; s++) seqs.push([`${n} ${s}`, s * mult, steps, mix]); };
if (fam === 'default') span('default', 7919, 14, D); else if (fam === 'along') span('along', 104_729, 16, A); else if (fam === 'heavy') span('heavy', M, 20, H);
else for (const [s, n, m, k] of [[286, 20, D, 7919], [418, 20, D, 7919], [649, 20, D, 7919], [1072, 20, D, 7919], [5413, 30, L, 7919], [5606, 30, L, 7919], [51, 20, D, M], [93, 20, A, M], [52, 20, H, M], [106, 20, H, M]] as any) seqs.push([`regression ${s}`, s * k, n, m]);
const h = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16); const out: string[] = []; let seats = 0;
for (const [name, seed, steps, mix] of seqs) { const r = G.rng(seed), p = T.framed(); const live: any = { ways: [], kerbs: [], next: 0 };
  for (let i = 0; i < steps; i++) { const was = { ways: live.ways.slice(), kerbs: live.kerbs.slice() }; const b = G.randomBatch(p, live, r, mix); let x: any; try { x = TX.tx(p, T.spec(b.level, { rederivesFrom: 0 }), b.fn); } catch (e: any) { out.push(`${name} @${i} ${b.kind} THROW ${e.message}`); break; }
    if (!x.ok) { live.ways = was.ways; live.kerbs = was.kerbs; } const n = x.ok && /remove|stretch|clear|own/.test(b.kind) ? x.value.record?.warnings.filter((w: any) => w.code === 'W_ATTRACTED').length ?? 0 : 0; seats += n + (x.ok ? x.value.record?.moved.length ?? 0 : 0);
    out.push(`${name} @${i} ${b.kind} ${x.ok ? 'ok' : x.code + ' ' + x.detail} ${h(T.state(p))} ${h(JSON.stringify(x.ok ? x.value.record : null))}`); } }
writeFileSync(OUT, out.join('\n') + '\n'); console.log(JSON.stringify({ tree, fam, lines: out.length, refused: out.filter((l) => / E_[A-Z_]+ /.test(l)).length, throws: out.filter((l) => / THROW /.test(l)).length, seats }));
