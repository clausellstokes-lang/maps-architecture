// node ana.mjs profile.json [N] : the CPU profile of S3 … S5 split by step (S3 wall, S3 rest, S4, S5a … S5d) and by kind of work; N heaviest self functions per step
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(process.argv[2])); const N = Number(process.argv[3] ?? 0);
const id = new Map(p.nodes.map((n) => [n.id, n])); const par = new Map();
for (const n of p.nodes) for (const c of n.children ?? []) par.set(c, n.id);
const strip = (s) => s.replace(/\d+$/, '');
const nm = (n) => strip(id.get(n).callFrame.functionName || '(anon)');
// the step a frame opens, and the kind of work the OUTERMOST matching frame below the step opens
const STEP = { traceWithStrips: 'S3wall', s3Slice: 'S3slice', runS4: 'S4', mainRoadsStep: 'S5b', traceStep: 'S5a', growthStep: 'S5c', pruneAndTrim: 'S5c', capacityStep: 'S5d', growthStart: 'S5start' };
const KIND = { buildOverlay: 'overlay', windingLabels: 'overlay', traceKept: 'overlay', overlayRegion: 'overlay', takeSavepoint: 'savepoint', opSave: 'savepoint', restore: 'savepoint', rollback: 'savepoint', undoTo: 'savepoint', pointLocate: 'index read', query: 'index read', insertChain: 'write', splitThrough: 'write', removeEdges: 'write', setOwner: 'write', retypeEdges: 'write', tx: 'tx frame', resolve: 'resolve', '(garbage collector)': 'gc' };
// a commit's own work sits under tx outside every op and every caller callback: 'tx frame'; the callbacks reset the kind to geometry
const RESET = new Set(['fn', '(anon)']);
const memo = new Map();
function of(n) {
  if (memo.has(n)) return memo.get(n);
  const q = par.get(n); let s = q === undefined ? { step: 'other', kind: 'geometry' } : of(q);
  const f = nm(n);
  if (STEP[f] !== undefined && s.step !== 'S3wall') s = { step: STEP[f], kind: 'geometry' };
  const k = KIND[f];
  if (k !== undefined && (s.kind === 'geometry' || s.kind === 'tx frame')) s = { step: s.step, kind: k };
  else if (s.kind === 'tx frame' && /packages\/layout|layout\/src/.test(id.get(n).callFrame.url)) s = { step: s.step, kind: 'geometry' };
  else if (s.kind === 'tx frame' && LAYOUT.has(f)) s = { step: s.step, kind: 'geometry' };
  memo.set(n, s); return s;
}
// layout functions called back inside a batch (the bundle has one url, so by name)
const LAYOUT = new Set(['whyNot', 'sideOfFace', 'foreign', 'take', 'legal', 'attempt_l', 'placeGateVertices', 'committedWetEdge', 'sideDeparture', 'looseGate', 'brokenSpan', 'wetSetback', 'tryInsert', 'distToRing', 'deeperThan', 'insideRing', 'inside', 'near', 'add', 'headingStep', 'mark', 'wayLines', 'firstExit', 'faces', 'rings', 'depthIn', 'over', 'owner']);
const T = new Map(); const S = new Map();
let gcT = 0;
let last = 'other';
p.samples.forEach((s, i) => {
  const d = p.timeDeltas[i] / 1000; const o = of(s);
  let step = o.step; if (nm(s) === '(garbage collector)') { step = last; o.kind = 'gc'; } else if (step !== 'other') last = step; else if (nm(s) !== '(idle)' && nm(s) !== '(program)') last = 'other';
  if (!T.has(step)) T.set(step, new Map()); const m = T.get(step); const kind = nm(s) === '(garbage collector)' ? 'gc' : o.kind; m.set(kind, (m.get(kind) ?? 0) + d);
  if (!S.has(step)) S.set(step, new Map()); const g = S.get(step); const seen = new Set(); const self = nm(s); g.set(self, { s: (g.get(self)?.s ?? 0) + d, t: g.get(self)?.t ?? 0 });
  let x = s; while (x !== undefined) { const f = nm(x); if (!seen.has(f)) { seen.add(f); const e = g.get(f) ?? { s: 0, t: 0 }; e.t += d; g.set(f, e); } x = par.get(x); }
});
const kinds = ['geometry', 'overlay', 'write', 'tx frame', 'savepoint', 'index read', 'resolve', 'gc'];
console.log('step'.padEnd(9), 'ms'.padStart(7), kinds.map((k) => k.padStart(10)).join(' '));
for (const st of ['S3slice', 'S3wall', 'S4', 'S5start', 'S5b', 'S5a', 'S5c', 'S5d', 'other']) { const m = T.get(st); if (!m) continue; let t = 0; for (const v of m.values()) t += v; console.log(st.padEnd(9), t.toFixed(0).padStart(7), kinds.map((k) => (m.get(k) ?? 0).toFixed(0).padStart(10)).join(' ')); }
if (N > 0) for (const st of ['S3wall', 'S4', 'S5start', 'S5b', 'S5a', 'S5c', 'S5d']) { const g = S.get(st); if (!g) continue; console.log(`== ${st} self: ` + [...g].sort((a, b) => b[1].s - a[1].s).slice(0, N).map(([f, e]) => `${f} ${e.s.toFixed(0)}`).join(' | ')); console.log('   incl: ' + [...g].sort((a, b) => b[1].t - a[1].t).slice(0, N * 2).map(([f, e]) => `${f} ${e.t.toFixed(0)}`).join(' | ')); }
