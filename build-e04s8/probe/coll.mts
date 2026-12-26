const root = '/home/user/maps-architecture/plat';
const L = await import(`${root}/packages/layout/src/index.ts`);
const C = await import(`${root}/packages/testkit/src/edge/chain.ts`);
const [a, b] = process.argv.slice(2).map(Number); let n = 0;
for (let seed = a; seed <= b; seed++) { let info = ''; C.edgeChain(seed, { blueprint: C.SMALL_FLAT, upTo: 'S5', s5: { after: (state: any) => { const x = state.stages[state.lastWithLand - 1]?.boundary; if (!x) return; n++; const m = x.set.outline.length - L.mergeCollinear(x.set.outline).length; if (m > 0 || !L.simpleCcw(x.set.outline)) info = `${seed} coll ${m} simple ${L.simpleCcw(x.set.outline)} ribbon ${x.ribbon}`; } } }); if (info) console.log(info); }
console.log('done', a, b, n); process.exit(0);
