// usage: tsx --conditions=plat-source census.mts <tree> <sequences> <seed>  — Q184 (a)'s reading after every commit
const [tree, N, SEED] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const W = `/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const A = await import(`${W}/src/arena/index.ts`);
const TX = await import(`${W}/src/tx/index.ts`);
const IC = await import(`${W}/src/insert/insertChain.ts`);
const IO = await import(`${W}/src/io/index.ts`);
const I = await import(`${W}/src/invariants/index.ts`);
const WP = await import(`${W}/src/warp/index.ts`);
const T = await import(`${W}/test/tx/support.ts`);
const { rng } = await import(`${W}/test/arena/support.ts`);
const st: Record<string, any> = { sequences: N, commits: 0, refused: 0, throws: {}, writes: 0, commitsWithRows: 0, rowReadings: 0, problems: {}, plainOnly: 0, ops: {} };
const samples: string[] = [];
const bump = (o: any, k: string) => { o[k] = (o[k] ?? 0) + 1; };
const Y = 2000;
for (let s = 0; s < N; s++) {
  const r = rng(SEED * 1_000_003 + s);
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const p = T.framed();
  const live: { e: string; level: number; pts: number[][] }[] = [];
  const trace: string[] = [];
  let next = 0;
  const after = (op: string) => {
    st.commits++; bump(st.ops, op); try { const dd = IO.decodeArena(IO.encodeArena(p), p.key); if (!dd.ok) { bump(st.throws, 'DECODE ' + dd.detail.replace(/\d+/g, '#')); if (samples.length < 2) samples.push(s + ' ' + dd.detail + '\n   ' + trace.join('\n   ')); } } catch (e: any) { bump(st.throws, 'ENCODE ' + String(e.message).replace(/\d+/g, '#')); }
    let rows = 0;
    const R = p.roles; const id = A.roleIdOf('shape');
    for (let q = 0; q < p.slots.role.top; q++) if (R.kind[q] === id) rows++;
    if (rows > 0) { st.commitsWithRows++; st.rowReadings += rows; }
    const c = I.checkStageEnd(p).find((x: any) => x.name === 'references-resolve');
    for (const q of c.problems) if (q.includes('shape row')) { bump(st.problems, `${op}: ${q.replace(/.*guards nothing: /, '')}`); if (samples.length < 6) samples.push(`${s} ${op} ${q}\n   ${trace.join('\n   ')}`); }
  };
  const run = (op: string, level: number, fn: (o: any) => any): boolean => {
    trace.push(op);
    try { const x = TX.tx(p, T.spec(level, { rederivesFrom: 0 }), fn); if (x.ok) { after(op.split(' ')[0]); return true; } st.refused++; return false; }
    catch (e: any) { bump(st.throws, String(e.message).replace(/\d+/g, '#').slice(0, 140)); return false; }
  };
  const xs = () => 500 + 100 * int(0, 30) + 7 * int(0, 2);
  const insert = () => {
    const k = r(); let pts: number[][];
    const a = xs(); let b = xs(); while (Math.abs(a - b) < 300) b = xs();
    const lo = Math.min(a, b), hi = Math.max(a, b);
    if (k < 0.55) { const inn = new Set<number>(); for (let i = int(0, 3); i > 0; i--) inn.add(int(lo + 50, hi - 50)); pts = [[lo, Y], ...[...inn].sort((u, w) => u - w).map((x) => [x, Y + int(-1, 1)]), [hi, Y]]; }
    else if (k < 0.75) pts = [[lo, Y + (r() < 0.5 ? -1 : 1) * int(200, 800)], [lo + 60, Y], [hi, Y]];
    else if (k < 0.9) { const c = xs(); pts = [[c, Y - 500], [c, Y], [c + int(0, 1) * 40, Y + 500]]; }
    else { const c = xs(); pts = [[c, Y - 500], [c, Y]]; }
    if (r() < 0.5) pts.reverse();
    const ring = r() < 0.45; if (ring) { const x0 = xs(), w = int(80, 900), h = int(80, 700); pts = [[x0, Y], [x0 + w, Y + int(-3, 3)], [x0 + w + int(-60, 60), Y + h], [x0 + int(-60, 60), Y + h]]; }
    const level = r() < 0.35 ? 1 : r() < 0.7 ? 2 : 3; const e = `c:${next++}`;
    const roles = r() < 0.2 ? [{ role: 'invisible', entity: e }, { role: 'district_bound', entity: e }] : [{ role: 'invisible', entity: e }];
    if (run(`insert ${e} L${level} ${JSON.stringify(pts)}`, level, (o) => IC.insertChain(o, pts.map(([x, y]) => T.pt(x, y)), roles, 'mandatory', ring ? { closed: true } : {}))) live.push({ e, level, pts });
  };
  for (let i = int(2, 4); i > 0; i--) insert();
  for (let i = int(3, 7); i > 0; i--) {
    const k = r();
    if (live.length === 0 || k > 0.82) { insert(); continue; }
    const c = live[int(0, live.length - 1)];
    const drop = () => live.splice(live.indexOf(c), 1);
    if (k < 0.25) { if (run(`remove ${c.e}`, c.level, (o) => { const x = TX.removeEdges(o, { role: 'invisible', entity: c.e }); if (!x.ok) return x; TX.removeEdges(o, { role: 'district_bound', entity: c.e }); return x; })) drop(); continue; }
    if (k < 0.32) { run(`role ${c.e}`, c.level, (o) => TX.removeEdges(o, { role: 'district_bound', entity: c.e })); continue; }
    if (k < 0.7) {
      const vs: number[] = []; const O = p.halfEdges.origin;
      for (let e = 0; e < p.slots.pair.top; e++) if (A.isHalfEdgeLive(p, 2 * e) && A.rowsOn(p, 'edge', 2 * e).some((q: number) => A.idOf(p, p.roles.entity[q]) === c.e)) for (const v of [O[2 * e], O[2 * e + 1]]) if ((process.env.FINER || p.vertices.level[v] <= c.level) && !vs.includes(v)) vs.push(v);
      vs.sort((u, w) => p.vertices.x[u] - p.vertices.x[w] || p.vertices.y[u] - p.vertices.y[w]);
      if (vs.length < 3) continue;
      const i0 = int(0, vs.length - 2), j0 = int(i0 + 1, vs.length - 1);
      const at = (v: number) => T.pt(p.vertices.x[v], p.vertices.y[v]);
      const ref = { chain: { role: 'invisible', entity: c.e }, from: at(vs[i0]), to: at(vs[j0]) };
      if (k < 0.48) run(`stretch ${c.e} ${ref.from.x},${ref.from.y} ${ref.to.x},${ref.to.y}`, c.level, (o) => TX.removeEdges(o, ref));
      else { const to = r() < 0.3 && live.length > 1 && !process.env.FRESH ? live[int(0, live.length - 1)].e : `c:${next++}`; if (to !== c.e && run(`rekey ${c.e}>${to} ${ref.from.x},${ref.from.y} ${ref.to.x},${ref.to.y}`, c.level, (o) => TX.retypeEdges(o, ref, [], [], { from: c.e, to })) && !live.some((q) => q.e === to)) live.push({ e: to, level: c.level, pts: c.pts }); }
      continue;
    }
    const cx = xs(), h = int(60, 500), dy = int(-60, 60), lv = r() < 0.5 ? 2 : c.level;
    run(`warp L${lv} ${cx} ${h} ${dy}`, lv, (o) => WP.warp(o, { displacement: () => ({ x: 0, y: dy }) }, lv, [T.pt(cx - h, Y - h), T.pt(cx + h, Y - h), T.pt(cx + h, Y + h), T.pt(cx - h, Y + h)]));
  }
}
st.writes = (globalThis as any).__shapeWrites ?? 0;
console.log(JSON.stringify(st, null, 1)); for (const x of samples) console.log(x);
