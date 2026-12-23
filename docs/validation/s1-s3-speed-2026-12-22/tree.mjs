// node tree.mjs profile.json <root function> [minShare%] [depth] : the heaviest paths below a function, inclusive ms; then self time by function under it
import fs from 'node:fs';
const [file, root, minS = '2', depthS = '14'] = process.argv.slice(2);
const p = JSON.parse(fs.readFileSync(file)); const id = new Map(p.nodes.map((n) => [n.id, n]));
const self = new Map(); p.samples.forEach((s, i) => self.set(s, (self.get(s) ?? 0) + (p.timeDeltas[i] ?? 0) / 1000));
const nm = (n) => (n.callFrame.functionName || '(anon)') + ':' + (n.callFrame.lineNumber + 1);
const incl = new Map(); const inc = (n) => { if (incl.has(n.id)) return incl.get(n.id); let t = self.get(n.id) ?? 0; for (const c of n.children ?? []) t += inc(id.get(c)); incl.set(n.id, t); return t; };
for (const n of p.nodes) inc(n);
const par = new Map(); for (const n of p.nodes) for (const c of n.children ?? []) par.set(c, n.id);
const under = (n) => { let q = par.get(n.id); while (q !== undefined) { if (id.get(q).callFrame.functionName === root) return true; q = par.get(q); } return false; };
const tops = p.nodes.filter((n) => n.callFrame.functionName === root && !under(n));
const total = tops.reduce((a, n) => a + inc(n), 0); console.log(root, 'total', Math.round(total), 'ms in', tops.length, 'node(s)');
// merge the subtrees by path of names
const show = (ns, d) => { if (d > Number(depthS)) return; const by = new Map(); for (const n of ns) for (const c of n.children ?? []) { const m = id.get(c); const k = nm(m); (by.get(k) ?? by.set(k, []).get(k)).push(m); }
  for (const [k, ms] of [...by].map(([k, ms]) => [k, ms, ms.reduce((a, m) => a + inc(m), 0)]).sort((a, b) => b[2] - a[2])) { const t = ms.reduce((a, m) => a + inc(m), 0); if (t < total * Number(minS) / 100) continue; const s = ms.reduce((a, m) => a + (self.get(m.id) ?? 0), 0); console.log('  '.repeat(d) + k, Math.round(t), 'self', Math.round(s)); show(ms, d + 1); } };
show(tops, 1);
const S = new Map(); const walk = (n) => { const k = nm(n); S.set(k, (S.get(k) ?? 0) + (self.get(n.id) ?? 0)); for (const c of n.children ?? []) walk(id.get(c)); }; tops.forEach(walk);
console.log('self:', [...S].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | '));
