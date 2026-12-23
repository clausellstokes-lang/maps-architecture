// score-state.mts <plat root of a mirror> <file to write>: the reference score as an authoritative run on the reference
// machine would leave it, written through the tree's own writer into a copy of the null form. Never the committed file.
// Run from the mirror's plat/: corepack pnpm exec tsx --conditions=plat-source <this file> "$PWD" <file>
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const [root, out] = process.argv.slice(2).map((p) => resolve(p));
const load = (rel: string): Promise<any> => import(pathToFileURL(join(root, rel)).href);
const h = await load('bench/src/host/index.ts');
const { CALIBRATE_VERSION } = await load('bench/src/calibrate/index.ts');
writeFileSync(out, `${JSON.stringify({ $comment: 'planted; M0-t-01 writes the score once', score: null, unit: 'ms', calibrateVersion: null, host: null, measuredAt: null, writtenBy: null, calibration: null }, null, 2)}\n`);
const host = { cpu: 'Apple M1', cores: 8, performanceCores: 4, efficiencyCores: 4, memoryBytes: 16 * 1024 ** 3, os: { name: 'macOS', version: '14.7.8', build: '23H730' }, node: 'v24.12.0', arch: 'arm64', kind: 'native-arm64', browser: null };
const rec = h.writeReferenceScore(
  { scores: [15.843, 15.831], calibrateVersion: CALIBRATE_VERSION, host, stamp: { readings: 'measured', reasons: [h.NO_REFERENCE_SCORE] } },
  { path: out, writtenBy: "M0-t-01 through bench:timing-phase (M0-t-00's script), PLAT_TIMING_TOKEN planted", at: '2026-12-29T21:03:11.114Z' },
);
console.log(`${out}: score ${String(rec.score)}`);
