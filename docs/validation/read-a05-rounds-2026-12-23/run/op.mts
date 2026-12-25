// op.mts <tree> <sequences> <seed> [show] : the own-point family with both oracles
const [tree, N, SEED, SHOW] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5] ?? 2)];
const W = `/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const A = await import(`${W}/src/arena/index.ts`), TX = await import(`${W}/src/tx/index.ts`), IC = await import(`${W}/src/insert/insertChain.ts`), IO = await import(`${W}/src/io/index.ts`), I = await import(`${W}/src/invariants/index.ts`), WP = await import(`${W}/src/warp/index.ts`), T = await import(`${W}/test/tx/support.ts`);
const { rng } = await import(`${W}/test/arena/support.ts`);
const st: any = { seqs: 0, commits: 0, ops: {}, refused: {}, throws: {}, rows: 0, due: 0, first: null, bad: {} }; const samples: string[] = [];
const bump = (o: any, k: string) => { o[k] = (o[k] ?? 0) + 1; };
const SH = A.roleIdOf('shape');
const dseg = (x: number, y: number, s: number[]) => { const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / l)) : 0; return Math.hypot(x - s[0] - t * dx, y - s[1] - t * dy); };
for (let s = 0; s < N; s++) {
  st.seqs++; const r = rng(SEED * 1_000_003 + s); const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const p = T.framed(); const X = () => p.vertices.x, Y = () => p.vertices.y, O = () => p.halfEdges.origin; const tr: string[] = []; let dead = false; let whole = true; let next = 0;
  const live: { e: string; l: number; role: string }[] = [];
  const due = new Map<string, { x: number; y: number; e: string; l: number }>();
  const ents = (h: number, l: number): string[] => p.halfEdges.level[h >> 1] > l ? [] : A.rowsOn(p, 'edge', h).filter((q: number) => p.roles.level[q] <= l).map((q: number) => A.idOf(p, p.roles.entity[q]));
  const segs = (e: string, role: string): number[][] => { const o: number[][] = []; for (let q = 0; q < p.slots.pair.top; q++) if (A.isHalfEdgeLive(p, 2 * q) && A.rowsOn(p, 'edge', 2 * q).some((z: number) => A.idOf(p, p.roles.entity[z]) === e && A.roleInfo(p.roles.kind[z]).name === role)) o.push([X()[O()[2 * q]], Y()[O()[2 * q]], X()[O()[2 * q + 1]], Y()[O()[2 * q + 1]]]); return o; };
  const liveSegs = (e: string): number[][] => ['invisible', 'kerb'].flatMap((q) => segs(e, q));
  const report = (k: string, d: string) => { bump(st.bad, k); if (st.first === null) st.first = s; if (samples.length < SHOW) samples.push(`#### seq ${s} ${k} ${d}\n  ${tr.join('\n  ')}`); dead = true; };
  const conds = (v: number, e: string, l: number): string => { // the state conditions of a row, by the oracle's own reading
    if (!(p.vertices.flags[v] & 4)) return 'unflagged'; const round = A.outgoing(p, v).filter((h: number) => p.halfEdges.level[h >> 1] <= l).map((h: number) => ents(h, l)); const on = round.filter((q: string[]) => q.includes(e)).length; if (on < 2) return 'ends'; if (!round.some((q: string[]) => q.some((f) => f !== e))) return round.length === 2 ? 'alone' : 'aloneX'; return on === 2 ? 'two' : 'more'; };
  const after = () => {
    st.commits++; const pr = [...T.allProblems(p), ...I.hardProblems(I.checkCI(p)).map(String)]; if (pr.length) return report('INVALID', pr[0]);
    for (const c of I.checkStageEnd(p)) if (c.name === 'references-resolve' && c.problems.length) return report('IDLE', c.problems[0]);
    try { const z = IO.decodeArena(IO.encodeArena(p), p.key); if (!z.ok) return report('LOAD', z.code + ' ' + z.detail); } catch (x: any) { return report('ENCODE', x.message); }
    for (let q = 0; q < p.slots.role.top; q++) if (p.roles.kind[q] === SH) st.rows++;
    for (const [k, d] of due) { const v = T.vertexAtPoint(p, d.x, d.y); if (v < 0) { if (!liveSegs(d.e).some((g) => dseg(d.x, d.y, g) <= 0.8)) { due.delete(k); continue; } report('LOST', `${d.e}@${d.x},${d.y}`); return; } const c = conds(v, d.e, d.l); if (c === 'unflagged' || c === 'ends' || c === 'alone') { due.delete(k); continue; } st.due++; if (!A.rowsOn(p, 'vertex', v).some((q: number) => p.roles.kind[q] === SH && A.idOf(p, p.roles.entity[q]) === d.e)) return report('MISSING', `${d.e}@${d.x},${d.y} ${c}`); }
    if (whole) for (let q = 0; q < p.slots.role.top; q++) if (p.roles.kind[q] === SH) { const v = A.rowElement(p, q); if (!due.has(`${X()[v]},${Y()[v]},${A.idOf(p, p.roles.entity[q])}`)) return report('EXTRA', `${A.idOf(p, p.roles.entity[q])}@${X()[v]},${Y()[v]}`); }
  };
  const run = (name: string, l: number, f: any, pre?: () => void): boolean => { tr.push(name); const op = name.split(' ')[0]; try { const x = TX.tx(p, T.spec(l, { rederivesFrom: 0 }), f); if (!x.ok) { bump(st.refused, `${op} ${x.code}`); return false; } bump(st.ops, op); pre?.(); after(); return true; } catch (e: any) { bump(st.throws, op + ' ' + String(e.message).replace(/\d+/g, '#').slice(0, 120)); if (samples.length < SHOW) samples.push(`#### seq ${s} THROW ${e.message}\n  ${tr.join('\n  ')}`); if (st.first === null) st.first = s; dead = true; return false; } };
  const y1 = 2000 + int(-300, 300); const by = (x: number) => 2000 + ((y1 - 2000) * (x - 200)) / 3600;
  const put = (pts: number[][], l: number) => {
    pts = pts.map(([x, y]) => [Math.round(x), Math.round(y)]).filter((q, i, a) => i === 0 || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]); if (pts.length < 2) return;
    let e = `c${next++}`, role = 'invisible', reuse = false; if (live.length && r() < 0.2) { const c = live[int(0, live.length - 1)]; e = c.e; role = r() < 0.6 ? c.role : 'kerb'; reuse = true; whole = false; }
    const before = segs(e, role); let placed: number[] = [];
    run(`put ${e}/${role} L${l} ${JSON.stringify(pts)}`, l, (o: any) => { const x = IC.insertChain(o, pts.map(([x, y]) => T.pt(x, y)), [{ role, entity: e }], 'mandatory'); if (x.ok) placed = x.value.placed.slice(); return x; }, () => {
      const own = new Set(placed);
      if (!reuse) { // bends, by a walk over e's rows from each landed point
        const nb = (v: number) => A.outgoing(p, v).filter((h: number) => ents(h, l).includes(e));
        for (const v0 of new Set(placed)) for (const h0 of nb(v0)) { const path = [v0]; let h = h0; for (;;) { const w = O()[h ^ 1]; if (p.vertices.level[w] <= l) path.push(w); const n = nb(w); if (new Set(placed).has(w) || n.length !== 2) break; h = n[0] === (h ^ 1) ? n[1] : n[0]; }
          if (nb(O()[h ^ 1]).length !== 2 && !new Set(placed).has(O()[h ^ 1])) continue;
          const mark = (i: number, j: number) => { let b = -1, bd = 0; for (let q = i + 1; q < j; q++) { const d = dseg(X()[path[q]], Y()[path[q]], [X()[path[i]], Y()[path[i]], X()[path[j]], Y()[path[j]]]); if (d > bd + 1e-9 || (Math.abs(d - bd) <= 1e-9 && b >= 0 && (Y()[path[q]] < Y()[path[b]] || (Y()[path[q]] === Y()[path[b]] && X()[path[q]] < X()[path[b]])))) { b = q; bd = d; } } if (b < 0 || bd <= 0.71) return; own.add(path[b]); mark(i, b); mark(b, j); }; mark(0, path.length - 1); }
      }
      for (const v of own) { if (conds(v, e, l) !== 'two') continue; const es = A.outgoing(p, v).filter((h: number) => ents(h, l).includes(e)); const fresh = es.some((h: number) => { const mx = (X()[v] + X()[O()[h ^ 1]]) / 2, my = (Y()[v] + Y()[O()[h ^ 1]]) / 2; return !before.some((q) => dseg(mx, my, q) <= 1); }) ; if (fresh || (reuse && before.length === 0)) due.set(`${X()[v]},${Y()[v]},${e}`, { x: X()[v], y: Y()[v], e, l }); }
      live.push({ e, l, role });
    });
  };
  const vs = () => { const o: number[][] = []; for (let v = 0; v < p.slots.vertex.top; v++) if (A.isVertexLive(p, v) && X()[v] > 100 && X()[v] < 3900 && Y()[v] > 100 && Y()[v] < 3900) o.push([X()[v], Y()[v]]); return o; };
  const lv = () => (r() < 0.4 ? 1 : r() < 0.6 ? 2 : 3);
  const own = (): number[][] => { const q = r(); const V = vs(); const c = V.length && r() < 0.6 ? V[int(0, V.length - 1)] : ((x) => [x, Math.round(by(x))])(int(500, 3400));
    if (q < 0.3) { const k = int(1, 3); const xs = [...new Set([c[0], ...Array.from({ length: k }, () => int(500, 3400))])].sort((a, b) => a - b); const o = xs.map((x) => (x === c[0] ? c : [x, by(x)])); return [[200, 2000], ...o, [3800, y1]].slice(int(0, 1)); }
    if (q < 0.55) { const a = r() * Math.PI, d = int(200, 900); return [[c[0] - d * Math.cos(a), c[1] - d * Math.sin(a)], c, [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)]]; }
    if (q < 0.8) { const a = r() * Math.PI, d = int(200, 900), off = int(-26, 26), ux = Math.cos(a), uy = Math.sin(a), x = c[0] - uy * off, y = c[1] + ux * off; return [[x - ux * d, y - uy * d], [x + ux * d, y + uy * d]]; }
    if (q < 0.92) return [[c[0] + int(-90, 90), r() < 0.5 ? 3500 : 500], c];
    const x1 = Math.min(3790, c[0] + int(150, 900)); return [c, [x1, by(x1)], ...(r() < 0.5 ? [[x1 + 60, by(x1) + 500]] : [])]; };
  put([[200, 2000], [3800, y1]], r() < 0.7 ? 1 : 2);
  for (let i = int(2, 4); i > 0 && !dead; i--) put(own(), lv());
  for (let i = int(3, 9); i > 0 && !dead; i--) {
    const q = r(); if (q < 0.3 || !live.length) { put(own(), lv()); continue; }
    const c = live[int(0, live.length - 1)]; const forget = (e: string) => { for (const [k, d] of due) if (d.e === e) due.delete(k); };
    if (q < 0.65) { run(`drop ${c.e}/${c.role} L${c.l}`, c.l, (o: any) => TX.removeEdges(o, { role: c.role, entity: c.e }), () => { for (let j = live.length - 1; j >= 0; j--) if (live[j].e === c.e && live[j].role === c.role) live.splice(j, 1); }); continue; }
    if (q < 0.88) { const sg = segs(c.e, c.role); const V = [...new Set(sg.flatMap((g) => [`${g[0]},${g[1]}`, `${g[2]},${g[3]}`]))].map((z) => z.split(',').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (V.length < 2) continue; const i0 = int(0, V.length - 2), j0 = int(i0 + 1, V.length - 1); const ref = { chain: { role: c.role, entity: c.e }, from: T.pt(V[i0][0], V[i0][1]), to: T.pt(V[j0][0], V[j0][1]) };
      if (q < 0.78) run(`stretch ${c.e}/${c.role} L${c.l} ${V[i0]} ${V[j0]}`, c.l, (o: any) => TX.removeEdges(o, ref)); else { whole = false; const to = `c${next++}`; run(`rekey ${c.e}>${to} L${c.l} ${V[i0]} ${V[j0]}`, c.l, (o: any) => TX.retypeEdges(o, ref, [], [], { from: c.e, to }), () => { live.push({ e: to, l: c.l, role: c.role }); }); } continue; }
    if (q < 0.95) { const V = vs(); if (!V.length) continue; const v = V[int(0, V.length - 1)], h = int(5, 300), d = [int(-25, 25), int(-25, 25)], l = lv(); due.clear(); whole = false; run(`warp L${l} ${d} at ${v} h${h}`, l, (o: any) => WP.warp(o, { displacement: () => ({ x: d[0], y: d[1] }) }, l, [T.pt(v[0] - h, v[1] - h), T.pt(v[0] + h, v[1] - h), T.pt(v[0] + h, v[1] + h), T.pt(v[0] - h, v[1] + h)])); continue; }
    whole = false; const l = r() < 0.5 ? 1 : 2; const F: number[] = []; for (let f = 0; f < p.slots.face[l].top; f++) if (A.isFaceLive(p, l, f)) F.push(f); if (!F.length) continue; run(`clearFiner L${l}`, l, (o: any) => { const z = TX.setOwner(o, F, 'blk'); return z.ok ? TX.clearFiner(o, { owner: 'blk', level: l }, l) : z; }, () => { due.forEach((d, k) => { if (d.l > l) due.delete(k); }); for (let j = live.length - 1; j >= 0; j--) if (live[j].l > l) live.splice(j, 1); });
  }
}
console.log(JSON.stringify(st, null, 0)); for (const x of samples) console.log(x);
