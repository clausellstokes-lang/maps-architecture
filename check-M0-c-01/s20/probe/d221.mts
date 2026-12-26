import { town } from '/home/user/maps-scratch/waves/check-M0-c-01/probe/town.mts';
import { writeFileSync } from 'node:fs';
const t = town({ fix: 'river', seed: 221, upTo: 'S3' }); const s = t.slice ?? t.bare; const { river, ...rep } = s.report;
writeFileSync(process.argv[2], JSON.stringify({ river, rep, picks: s.picks, routes: s.routes, gates: s.gates, thr: s.threshold, out: s.levelSet.outline, sites: s.gateSites, dest: s.destinations }));
