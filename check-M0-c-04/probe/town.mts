// check/M0-c-04-close-s10 — the checker's own town probe. town.mts <plat root> <kind> <seed> [key=value ...] -> one JSON line.
import { createHash } from 'node:crypto';
const [root, kind, seedText, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((x) => x.split('=')));
const seed = Number(seedText);
const L = await import(`${root}/packages/layout/src/index.ts`);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const { fieldT } = await import(`${root}/packages/layout/src/siting/field.ts`);
const { roleEdges } = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const base: Record<string, unknown> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief60: F.RELIEF_60, relief3000: F.RELIEF_3000 };
let bp: any = { ...(base[kind] as object) };
if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
if (opt.walled !== undefined) bp.walledHa = Number(opt.walled);
if (opt.test !== undefined) bp = F.testSized(bp);
if (opt.rings === 'drawn') bp.rings = 'drawn';
const name = [kind, seed, ...rest].join(' ');
const sha = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
type P = { x: number; y: number };
const key = (p: P) => `${p.x},${p.y}`;
const inside = (ring: readonly P[], q: P): boolean => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a.y > q.y) !== (b.y > q.y) && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
const segD = (p: P, a: P, b: P): number => { const dx = b.x - a.x, dy = b.y - a.y; const l = dx * dx + dy * dy; let t = l === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const ringD = (p: P, r: readonly P[]): number => { let d = Infinity; for (let i = 0; i < r.length; i++) d = Math.min(d, segD(p, r[i], r[(i + 1) % r.length])); return d; };
const orient = (a: P, b: P, c: P) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const segX = (a: P, b: P, c: P, d: P): boolean => { const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b); if (o1 !== o2 && o3 !== o4) return true; const on = (p: P, q: P, r: P) => orient(p, q, r) === 0 && Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y); return on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b); };
const t0 = Date.now();
const rec: any = { name, kind, seed, opt };
try {
  const registry = L.createRegistry();
  L.registerBase(registry);
  const product = registry.products.get('base');
  const kept = product.stages.filter((s: any) => ['S1', 'S3', 'S4', 'S5'].includes(K.stageText(s.id)));
  product.stages.splice(0, product.stages.length, ...kept);
  const out = L.run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  rec.bugs = out.report.bugs.map((b: any) => `${b.stage} ${b.cls} ${String(b.detail ?? b.message ?? '').slice(0, 300)}`);
  rec.ms = Date.now() - t0;
  const g = out.model.data.get('s5.growth');
  const s4 = out.model.data.get('s4');
  if (g !== undefined) {
    const slice = g.slice; const lat = slice.lattice; const site = slice.site; const f = lat.frame;
    const off = (p: P) => Math.min(p.x - f.minX, f.maxX - p.x, p.y - f.minY, f.maxY - p.y);
    const plat = g.kernel.plat(g.key);
    const ways: Map<string, [P, P][]> = roleEdges(plat, 'way');
    const cls = new Map<string, string>(g.ways.map((w: any) => [w.id, w.class]));
    const roadStage = new Map<string, number>(); for (const st of g.stages) for (const r of st.roads) roadStage.set(r.way.id, st.k);
    // LINE 1: T as S5 began, made by my own hand of the roads that stand; T at the end against a whole recompute
    const inward = slice.gates.map((gt: any) => ({ nodes: slice.routes.filter((r: any) => r.ordinal === gt.ordinal).flatMap((r: any) => r.nodes.slice(0, gt.routeIndex + 1)) }));
    const outward = s4.outward.map((o: any) => ({ nodes: [...o.nodes] }));
    const pull = g.pull === undefined ? {} : { pull: g.pull };
    const T0 = fieldT(lat, [...inward, ...outward], slice.field.a, pull);
    const Tend = fieldT(lat, [...inward, ...outward, ...g.stages.flatMap((s: any) => s.roads.map((r: any) => ({ nodes: [...r.nodes] })))], slice.field.a, pull);
    let dS3 = 0, dEnd = 0, worst = 0;
    for (let i = 0; i < T0.T.length; i++) { if (T0.T[i] !== slice.field.T[i]) dS3++; const a = Tend.T[i], b = g.field.T[i]; if (a !== b) { const d = Math.abs(a - b) / Math.max(1, Math.abs(a)); if (!(d <= 1e-9)) { dEnd++; worst = Math.max(worst, d); } } }
    rec.line1 = { outwardSame: g.outward === s4.outward || sha(g.outward) === sha(s4.outward), nodesT0NotS3: dS3, nodesEndNotRecompute: dEnd, worstRel: worst, stage1Field: g.stages[0].boundary.source === slice.field && g.stages[0].boundary.field === slice.field, stage1Set: g.stages[0].boundary.set === slice.levelSet };
    rec.stages = [];
    let wall: P[] = []; let wallGatesMain = 0; let before: any = g.stages[0].boundary;
    for (const st of g.stages) {
      const b = st.boundary;
      const r: any = { k: st.k, regime: st.regime, walled: st.walled, folded: st.foldedInto, n: st.count.n, measure: Math.round(st.count.measure), rule: st.count.rule, c: st.crossings.length, picks: st.picks.length, short: st.short, redraws: st.redraws, unserved: st.unserved.map((u: any) => [u.pick, u.why, (u.faults ?? []).join('/')]), nroads: st.roads.length };
      if (b) {
        const outline: P[] = b.set.outline;
        r.ribbon = b.ribbon === true; r.ribbonDue = !st.walled && wall.length > 0 && st.k >= 2;
        r.capped = b.capped; r.shortHa = +(b.shortfallCm2 / 1e8).toFixed(2); r.addedHa = +(b.addedCm2 / 1e8).toFixed(2); r.askedHa = site.land.stagesHa[st.k - 1];
        r.edge = sha(outline); r.wall = sha(st.wall); r.gates = st.gates.length;
        r.sourceIsT = b.source === g.field; r.offFrameM = Math.round(Math.min(...outline.map(off)) / 100);
        const mainBefore = [...ways].filter(([id]) => ['primary', 'through'].includes(cls.get(id) as string) && !(roadStage.get(id) !== undefined && (roadStage.get(id) as number) >= st.k));
        const mainSegs = mainBefore.flatMap(([, e]) => e);
        if (st.k >= 2 && !st.walled) {
          // LINE 4: the count off the edge before, the crossings against the last wall's main gates
          const ring: P[] = (r.ribbon ? before : b).set.outline; let per = 0; for (let i = 0; i < ring.length; i++) per += Math.hypot(ring[(i + 1) % ring.length].x - ring[i].x, ring[(i + 1) % ring.length].y - ring[i].y);
          const spacing = site.tables.table('regimes').num(st.regime, `mainRoadSpacingM.${site.rung}`) * 100;
          r.nMine = Math.round(per / spacing); r.wallMainGates = wallGatesMain;
          let ownPer = 0; for (let i = 0; i < outline.length; i++) ownPer += Math.hypot(outline[(i + 1) % outline.length].x - outline[i].x, outline[(i + 1) % outline.length].y - outline[i].y);
          r.nOwnOutline = Math.round(ownPer / spacing);
          // LINE 3: the land the stage adds, within 100 m of a main road that stood before the stage
          const C = 10000; const cells = new Map<string, [P, P][]>();
          for (const s of mainSegs) for (let x = Math.floor(Math.min(s[0].x, s[1].x) / C) - 1; x <= Math.floor(Math.max(s[0].x, s[1].x) / C) + 1; x++) for (let y = Math.floor(Math.min(s[0].y, s[1].y) / C) - 1; y <= Math.floor(Math.max(s[0].y, s[1].y) / C) + 1; y++) { const kk = `${x},${y}`; (cells.get(kk) ?? cells.set(kk, []).get(kk)!).push(s); }
          let all = 0, near = 0, farWall = 0; const prev = before.set.selected;
          for (let i = 0; i < lat.points.length; i++) { if (b.set.selected[i] !== 1 || prev[i] === 1 || lat.water[i] === 1 || lat.interior[i] !== 1) continue; all++; const p = lat.points[i]; if ((cells.get(`${Math.floor(p.x / C)},${Math.floor(p.y / C)}`) ?? []).some((s) => segD(p, s[0], s[1]) <= C)) near++; }
          r.near100 = +(near / Math.max(1, all)).toFixed(3); r.landNodes = all;
          if (wall.length > 0) r.reachM = Math.round(Math.max(...outline.map((p) => (inside(wall, p) ? 0 : ringD(p, wall)))) / 100);
          if (r.ribbon) { let z = 0; for (let i = 0; i < prev.length; i++) if (prev[i] === 1 && b.source.T[i] !== 0) z++; r.sourceEnclosureNot0 = z; r.sourceA = b.source.a; }
          // LINE 2: every later road of the unwalled stage
          const adj = new Map<string, { to: P; cm: number }[]>();
          for (const [a, c] of mainSegs) { const l = Math.hypot(a.x - c.x, a.y - c.y); (adj.get(key(a)) ?? adj.set(key(a), []).get(key(a))!).push({ to: c, cm: l }); (adj.get(key(c)) ?? adj.set(key(c), []).get(key(c))!).push({ to: a, cm: l }); }
          const dist = new Map<string, number>(); const todo: [number, P][] = [];
          for (const [a, c] of mainSegs) for (const p of [a, c]) if (inside(outline, p) && !dist.has(key(p))) { dist.set(key(p), 0); todo.push([0, p]); }
          while (todo.length > 0) { todo.sort((x, y) => y[0] - x[0]); const [d, p] = todo.pop()!; if (d > (dist.get(key(p)) as number)) continue; for (const { to, cm } of adj.get(key(p)) ?? []) { const nd = d + cm; if (nd < (dist.get(key(to)) ?? Infinity)) { dist.set(key(to), nd); todo.push([nd, to]); } } }
          const deepest = Math.max(0, ...mainSegs.flatMap(([a, c]) => [a, c]).filter((p) => (dist.get(key(p)) ?? -1) >= 6000).map(off));
          const froms = new Map<string, number>();
          r.roads = st.roads.map((x: any) => {
            froms.set(key(x.from.at), (froms.get(key(x.from.at)) ?? 0) + 1);
            let crossings = 0; for (let i = 1; i < x.points.length; i++) for (let j = 0; j < outline.length; j++) if (segX(x.points[i - 1], x.points[i], outline[j], outline[(j + 1) % outline.length])) crossings++;
            let len = 0, byWall = 0;
            for (let i = 1; i < x.points.length; i++) { const [a, c] = [x.points[i - 1], x.points[i]]; const l = Math.hypot(c.x - a.x, c.y - a.y); const n = Math.max(1, Math.ceil(l / 500)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; const p = { x: a.x + t * (c.x - a.x), y: a.y + t * (c.y - a.y) }; if (len > 6000 && wall.length > 0 && !inside(wall, p) && ringD(p, wall) <= 8000) byWall += l / n; len += l / n; } }
            const end = x.points[x.points.length - 1];
            return { id: x.way.id, forked: x.forked, outside: x.pick.outside === true, fromWay: x.from.way, fromClass: cls.get(x.from.way), fromStage: roadStage.get(x.from.way) ?? 0, alongM: dist.has(key(x.from.at)) ? Math.round((dist.get(key(x.from.at)) as number) / 100) : null, fromInside: inside(outline, x.from.at), offFrameM: Math.round(off(x.from.at) / 100), crossings, endOffCm: Math.round(off(end)), lenM: Math.round(len / 100), byWallM: Math.round(byWall / 100), nodes: x.nodes.length, level: x.level, pts: sha(x.points) };
          });
          r.deepestStartOffFrameM = Math.round(deepest / 100);
          r.leftTwice = [...froms.values()].filter((v) => v > 1).length;
        } else if (st.k >= 2) {
          const froms = new Map<string, number>(); for (const x of st.roads) froms.set(key(x.from.at), (froms.get(key(x.from.at)) ?? 0) + 1);
          r.leftTwice = [...froms.values()].filter((v) => v > 1).length;
          r.roads = st.roads.map((x: any) => ({ id: x.way.id, forked: x.forked, endOffCm: Math.round(off(x.points[x.points.length - 1])), pts: sha(x.points) }));
        }
        before = b;
      }
      rec.stages.push(r);
      if (st.wall) { wall = st.wall; wallGatesMain = st.gates.filter((x: any) => x.kind === 'main').length; }
    }
  }
} catch (e) { rec.threw = String((e as Error).stack ?? e).slice(0, 600); }
console.log(JSON.stringify(rec));
process.exit(0);
