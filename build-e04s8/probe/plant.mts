const root = process.argv[2];
const L = await import(`${root}/packages/layout/src/index.ts`);
const C = await import(`${root}/packages/testkit/src/edge/chain.ts`); const D = await import(`${root}/packages/testkit/src/edge/kinds.ts`);
for (const seed of process.argv.slice(3).map(Number)) for (const kind of [null, 'collinear', 'self-touching', 'coincident', 'zero-area', 'duplicate', 'antenna']) {
  let info: any = null; let t: any;
  try { t = C.edgeChain(seed, { blueprint: C.SMALL_FLAT, upTo: 'S6', s5: { after: (state: any) => { const b = state.stages[state.lastWithLand - 1]?.boundary; if (!b) return; const n = b.set.outline.length; const coll = n - L.mergeCollinear(b.set.outline).length; if (kind !== null) b.set.outline = D.degenerateRing(b.set.outline, kind); info = [n, b.set.outline.length, 'coll', coll, 'simple', L.simpleCcw(b.set.outline), 'ribbon', b.ribbon]; } } }); } catch (e) { console.log(seed, kind, 'threw', String(e).slice(0, 100)); continue; }
  const ref = t.refusals.get('S6'); const s6 = t.model.data.get('s6');
  console.log(seed, kind, info?.join(' '), ref ? `${ref.code} ${ref.detail.slice(0, 160)}` : 'committed', s6 ? [L.simpleCcw(s6.perimeter), s6.perimeter.length, s6.districts.length, s6.report.unowned, JSON.stringify(s6.report.leftOpen)].join(' ') : '');
}
process.exit(0);
