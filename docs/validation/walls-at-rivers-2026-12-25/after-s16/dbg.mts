import { town } from '/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/probe/town.mts';
for (const o of [{fix:'river',seed:127},{fix:'river',seed:151},{fix:'relief',seed:16},{fix:'relief',seed:83}]) {
  (globalThis as any).DBG = []; const t = town({ ...o, upTo: 'S3' }); const s = t.slice; const b = s.bankLater ?? s.bank;
  console.log(o.fix, o.seed, 'rivers', b.rivers.length, 'later', s.bankLater !== null, 'front share', s.report.river?.gates?.frontShare, JSON.stringify((globalThis as any).DBG));
}
