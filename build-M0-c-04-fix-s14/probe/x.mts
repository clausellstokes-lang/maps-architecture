import { L, Bank, made } from './lib.mts';
for (const x of process.argv.slice(2).map(Number)) {
  const r = made({ x, between: false }); const st = L.growthStart({ slice: r.slice, commit: r.commit, s4: r.s4, kernel: r.k, water: r.water });
  const m = L.mainRoadsStep(st, 2, L.mainRoadStream(r.slice)); const b = st.stages[1].boundary;
  const v = b.set.field.lattice;
  console.log(x, r.slice.report.river.rivers[0].role, r.slice.report.river.gates?.frontShare, 'later', r.slice.bankLater !== null, 'n', st.stages[1].count.n, 'share', v.room ? Bank.frontShare(b.set, v) : null, m.ok);
}
