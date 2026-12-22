import { deriveSpike } from '../bench/src/site/compose.js'; import { fixtureNamed } from '../bench/src/site/fixtures.js';
const t0 = performance.now(); const say = (...a: any[]) => console.log(((performance.now() - t0) / 1000).toFixed(1), ...a); let n = 0; (globalThis as any).__b2 = { shape: 'base', cap: (o: any) => { n++; if (n < 8) say('overlay', n, JSON.stringify(o.map((r: any) => [r.length, r[0]?.length]))); } };
setTimeout(() => 0, 0); process.on('exit', () => say('exit', n));
const d = deriveSpike(fixtureNamed('relief-60') as any, 1, 'default'); say('done', n, Object.keys(d.capture), JSON.stringify(d.report.stages.map((s: any) => [s.name, s.ms])));
