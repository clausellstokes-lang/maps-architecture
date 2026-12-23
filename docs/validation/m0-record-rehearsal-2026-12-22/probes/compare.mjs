// compare.mjs <out folder of both-states.sh>: the tests green at null and red when written, red in both, red at null only
import { readFileSync } from 'node:fs';
const load = (s) => {
  const m = new Map();
  for (const f of JSON.parse(readFileSync(`${process.argv[2]}/${s}.json`, 'utf8')).testResults) {
    const file = f.name.slice(f.name.indexOf('/bench/test/') + 1);
    if (f.assertionResults.length === 0) m.set(`${file} > (the file)`, [f.status, f.message ?? '']);
    for (const a of f.assertionResults) m.set(`${file} > ${a.fullName}`, [a.status, a.failureMessages?.[0] ?? '']);
  }
  return m;
};
const [n, w] = [load('null'), load('written')];
const red = (m, k) => m.has(k) && m.get(k)[0] !== 'passed';
const at = (m, k) => /bench\/test\/\S+?\.ts:(\d+)/.exec(m.get(k)?.[1] ?? '')?.[1] ?? '?';
const keys = [...new Set([...n.keys(), ...w.keys()])];
const part = (title, f, line) => {
  const l = keys.filter(f);
  console.log(`\n${title}: ${l.length}`);
  for (const k of l) console.log(`  ${k} (fails at line ${line(k)})`);
};
console.log(`${keys.length} tests; red at null ${keys.filter((k) => red(n, k)).length}, red when written ${keys.filter((k) => red(w, k)).length}`);
part('green at null, red when written', (k) => !red(n, k) && red(w, k), (k) => at(w, k));
part('red at null, green when written', (k) => red(n, k) && !red(w, k), (k) => at(n, k));
part('red in both', (k) => red(n, k) && red(w, k), (k) => `${at(n, k)} / ${at(w, k)}`);
