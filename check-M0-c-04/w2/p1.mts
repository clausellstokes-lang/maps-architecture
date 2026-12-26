// p1.mts: two towns of the second census read again: the refusal's whole text; the last stage's land, its threshold's and its pockets.
import { town } from '../probe/town.mts';
const out: any[] = [];
{
  const t = town({ fix: 'river', seed: 51, centre: [60, 300], widthM: 110, upTo: 'S5' } as any);
  out.push({ town: 'river 51 at 110 m', bugs: (t.out.report.bugs as any[]).map((b) => ({ stage: b.stage, cls: b.cls, code: b.code, detail: b.detail, message: b.message, keys: Object.keys(b) })) });
}
for (const o of [{ fix: 'river', seed: 50, centre: [60, 300], widthM: 110 }, { fix: 'relief', seed: 50, centre: [60, 300], widthM: 45 }]) {
  const t = town({ ...o, upTo: 'S5' } as any);
  const g = t.out.model.data.get('s5.growth');
  const l = g.slice.lattice; const bank = g.slice.bankLater;
  const s = g.stages[g.stages.length - 1]; const b = s.boundary;
  const cell = l.cellAreaCm2;
  // the selection at the stage's own threshold, before pockets: dry, interior, T <= t on the stage's lattice
  const sl = b.set.field.lattice; const T = b.set.field.T;
  let plain = 0; let sel = 0; let pocket = 0; let pocketOwn = 0; let pocketWet = 0; let pocketClosed = 0;
  for (let i = 0; i < T.length; i += 1) {
    const isSel = b.set.selected[i] === 1; const dry = l.water[i] === 0 && l.interior[i] === 1;
    if (isSel && dry) sel += 1;
    if (dry && sl.water[i] === 0 && T[i] <= b.set.t) plain += 1;
    if (isSel && dry && !(T[i] <= b.set.t)) { pocket += 1; if (bank.own[i] === 1) pocketOwn += 1; }
    if (isSel && bank.wet[i] === 1) pocketWet += 1;
    if (isSel && sl.room[i] === 0) pocketClosed += 1;
  }
  out.push({ town: o, k: s.k, t: b.set.t, askedCells: b.askedCm2 / cell, thresholdCells: b.threshold.landCm2 / cell, setCells: b.set.landCm2 / cell, filled: b.set.filled, rings: b.set.rings, dryAtT: plain, selDry: sel, selDryAboveT: pocket, ofThemOwnBank: pocketOwn, selWetOfBoundingRiver: pocketWet, selClosed: pocketClosed, capped: b.capped, thresholdKeys: Object.keys(b.threshold) });
}
console.log(JSON.stringify(out, null, 1));
