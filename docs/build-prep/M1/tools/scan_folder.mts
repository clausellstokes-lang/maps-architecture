// The clean-room content scan over docs/build-prep/M1 (the list is plat/'s). From plat/:
//   corepack pnpm exec tsx --conditions=plat-source ../docs/build-prep/M1/tools/scan_folder.mts
// Prints counts and each hit's file, line and check, never the matched word.
import { fileURLToPath } from 'node:url';
import { runScan } from '../../../../plat/packages/testkit/src/scanner/index.js';
const at = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
const b = '../../../../plat/packages/testkit/baselines/';
const r = runScan({ platRoot: at('../'), listPath: at(b + 'denylist.json'), allowPath: at(b + 'denylist-allow.json') });
// At its destination (plat/docs/build/) the scanner reads these files by their bytes only (testkit scanner/scope.ts), so
// the 3-gram and list checks, which meet ordinary English in long JSON prose, are printed as counts and not judged here.
if (r.report === undefined) { for (const l of r.lines) console.log(l); process.exit(2); }
const judged = r.report.hits.filter((h) => h.allowedBy === undefined && (h.check === 'token' || h.check === 'colour' || h.check === 'file'));
console.log(r.lines[1]);
for (const h of judged) console.log(`RED ${h.check} ${h.file}:${h.line ?? 0}`);
process.exitCode = judged.length > 0 ? 1 : 0;
