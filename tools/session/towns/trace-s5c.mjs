// listens to S5c's steps in memory (no file is changed): seeds, every step judged with its verdict, the prune's record
import { registerHooks } from 'node:module'; import { writeFileSync } from 'node:fs';
const T = globalThis.__TR = { seeds: [], steps: [], prune: [], main: [] }; let k = 0;
globalThis.__SEEDS = (a) => { k = a.k; T.seeds.push(...a.seeds.map((s) => [k, s.at.x, s.at.y, s.way, s.side])); };
globalThis.__LG = (f) => (p, c) => { const v = f(p, c); T.steps.push([k, p.at.x, p.at.y, +p.heading.toFixed(3), p.stepCm, p.steps, p.class, v.verdict === 'reject' ? v.why : 'ok', v.against?.id ?? v.against?.way ?? null, p.street]); return v; };
const seen = [];
registerHooks({ load(u, c, n) { const r = n(u, c); if (!/growth\/proposals\.ts|pipeline\/base\.ts/.test(u)) return r; let s = String(typeof r.source === 'string' ? r.source : Buffer.from(r.source)); let m = 0;
  if (u.includes('proposals')) { s = s.replace(/=\s*legal\(\{/g, () => (m += 1, '=globalThis.__LG(legal)({')).replace(/(const|let|var)\s+index\s*=\s*new FeatureIndex\(?\)?/, (x) => (m += 10, 'globalThis.__SEEDS(area);' + x)); }
  else s = s.replace(/prune\.push\(pr\.value\)/, (x) => (m += 100, '(globalThis.__TR.prune.push(pr.value),' + x + ')'));
  seen.push(m); return { ...r, source: s }; } });
process.on('exit', () => { writeFileSync(process.env.TRACE, JSON.stringify({ ...T, hooked: seen })); });
