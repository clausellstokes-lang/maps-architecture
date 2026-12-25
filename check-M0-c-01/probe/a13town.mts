// F1's town: `filled` of the slice's rounded set, and of the same set asked of levelSet directly.
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
const site = L.flatFixture(5, { frameAreaHa: 900, walledHa: 100, water: { faces: [[{ x: 15000, y: -10000 }, { x: 35000, y: -10000 }, { x: 35000, y: 10000 }, { x: 15000, y: 10000 }]], decks: [] } });
const s = L.s3Slice(site, { requestedN: 3 });
const direct = V.levelSet({ ...s.field }, s.threshold.t, { keepClear: [s.plaza.ring], round: { reachCm: 15000, first: true } });
let same = direct.selected.length === s.levelSet.selected.length; for (let i = 0; same && i < direct.selected.length; i += 1) same = direct.selected[i] === s.levelSet.selected[i];
console.log(`slice filled ${s.levelSet.filled}; levelSet(field, t1, { keepClear: [plaza.ring], round: { reachCm: 15000, first: true } }).filled ${direct.filled} (the same selection as the slice's: ${same}); selectNodes(field, t1, [plaza.ring]).filled ${V.selectNodes(s.field, s.threshold.t, [s.plaza.ring]).filled}; rings ${s.levelSet.rings}; n ${s.n}`);
