// check/M0-c-01-close-s9's own unit probes P2 (memory / byte identity), P3 (picks), P4 (withGatesAt), P7 (determinism).
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
const G: any = await import(`${plat}/packages/layout/src/siting/gates.ts`);
const SL: any = await import(`${plat}/packages/layout/src/siting/slice.ts`);
let fails = 0;
const say = (ok: boolean, what: string, extra = '') => { if (!ok) fails += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${extra ? ' — ' + extra : ''}`); };
const ser = (l: any) => JSON.stringify([[...l.selected].join(''), l.filled, l.landCm2, l.contour, l.contourEdges, l.rings, l.outline, l.smoothPasses, l.rounded === undefined ? null : [[...l.rounded.share].map((v: number) => (Number.isNaN(v) ? 'n' : v)), l.rounded.level, l.rounded.rimAt]]);
const fresh = (f: any) => ({ ...f });

// ---- P2: the one remembered selection --------------------------------------------------------------------------------------
for (const [name, site] of [['flat CITY 1', L.flatFixture(1)], ['flat 400/30 seed 5', L.flatFixture(5, { frameAreaHa: 400, walledHa: 30 })], ['flat 900/100 with a river, seed 3', L.flatFixture(3, { frameAreaHa: 900, walledHa: 100, water: { faces: [[{ x: 30000, y: -200000 }, { x: 36000, y: -200000 }, { x: 36000, y: 200000 }, { x: 30000, y: 200000 }]], decks: [{ id: 'bridge:0', a: { x: 30000, y: 0 }, b: { x: 36000, y: 0 } }] } })]] as const) {
  const s = L.s3Slice(site);
  const f = s.field; const t = s.threshold.t; const clear = s.lattice.costs.reservations.map((r: any) => r.ring);
  const R = { reachCm: 15000, first: true };
  const plainFresh = ser(V.levelSet(fresh(f), t, { keepClear: clear }));
  const roundFresh = ser(V.levelSet(fresh(f), t, { keepClear: clear, round: R }));
  const spanFresh = ser(V.levelSet(fresh(f), t, { keepClear: clear, spanReachCm: 15000 }));
  say(s.levelSet.rounded !== undefined, `${name}: the slice's set is rounded`);
  say(plainFresh !== roundFresh, `${name}: rounded and plain differ`);
  // the slice's field was last asked rounded (with pins): now plain on the SAME field
  say(ser(V.levelSet(f, t, { keepClear: clear })) === plainFresh, `${name}: plain after rounded on one field = plain fresh`);
  say(ser(V.levelSet(f, t, { keepClear: clear, round: R })) === roundFresh, `${name}: rounded after plain on one field = rounded fresh`);
  say(ser(V.levelSet(f, t, { keepClear: clear, round: { reachCm: 10000, first: true } })) === ser(V.levelSet(fresh(f), t, { keepClear: clear, round: { reachCm: 10000, first: true } })), `${name}: reach 100 m after 150 m = fresh`);
  say(ser(V.levelSet(f, t, { keepClear: clear, round: { reachCm: 10000, first: false } })) === ser(V.levelSet(fresh(f), t, { keepClear: clear, round: { reachCm: 10000, first: false } })), `${name}: later stage after first = fresh`);
  const keepA = new Uint8Array(f.T.length); const keepB = new Uint8Array(f.T.length);
  // hold a far block of land nodes in B
  let held = 0; for (let i = 0; i < keepB.length && held < 40; i += 1) if (s.lattice.interior[i] === 1 && s.lattice.water[i] === 0 && s.levelSet.selected[i] === 1) { keepB[i] = 1; held += 1; }
  const a = ser(V.levelSet(f, t, { keepClear: clear, round: { ...R, keep: keepA } }));
  const b = ser(V.levelSet(f, t, { keepClear: clear, round: { ...R, keep: keepB } }));
  say(b === ser(V.levelSet(fresh(f), t, { keepClear: clear, round: { ...R, keep: keepB } })), `${name}: other held nodes (another array) after one = fresh`);
  say(a === roundFresh, `${name}: an all-zero keep = no keep`);
  say(ser(V.levelSet(f, t, { keepClear: clear, spanReachCm: 15000 })) === spanFresh, `${name}: span after rounded = span fresh`);
  say(ser(V.levelSet(f, t, { keepClear: clear })) === plainFresh, `${name}: plain after span = plain fresh`);
  say(ser(V.levelSet(f, t, { keepClear: clear, round: R, spanReachCm: 15000 })) === roundFresh, `${name}: span is not read with round`);
  say(ser(V.levelSet(f, t, { keepClear: clear, round: R })) === roundFresh, `${name}: round after round+span = rounded fresh`);
  say(ser(V.levelSet(f, t, {})) === ser(V.levelSet(fresh(f), t, {})), `${name}: no clear rings after clear rings = fresh`);
  const dry = !s.lattice.water.includes(1);
  if (dry) say(spanFresh === plainFresh, `${name}: a dry field with spanReachCm is byte-identical`);
  // P7: the slice again, same bytes
  const s2 = L.s3Slice(name.startsWith('flat CITY') ? L.flatFixture(1) : site);
  say(JSON.stringify([s.picks, s.gates, s.routes, s.levelSet.outline, s.levelSet.contour, [...s.levelSet.selected].join('')]) === JSON.stringify([s2.picks, s2.gates, s2.routes, s2.levelSet.outline, s2.levelSet.contour, [...s2.levelSet.selected].join('')]), `${name}: s3Slice twice, the same`);
  // pinned outline keeps gates
  say(s.gates.every((g: any) => s.levelSet.outline.some((q: any) => q.x === g.at.x && q.y === g.at.y)), `${name}: every gate a vertex of the outline`);
}

// ---- P3: the picks ----------------------------------------------------------------------------------------------------------
{
  const site = L.flatFixture(7);
  const s = L.s3Slice(site);
  const counting = () => { const st = site.stream(K.CONCERNS['gate.pick']); let n = 0; return { st: new Proxy(st, { get(t: any, k: any) { if (k === 'float01') return () => { n += 1; return t.float01(); }; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } }), count: () => n }; };
  for (const n of [0, 1, 3, 7, 12]) { const c = counting(); const p = G.gatePicks(s.pickSet, n, c.st, { centre: site.centre }); say(c.count() === 360 * p.length && p.length === n, `picks: N = ${n} draws ${c.count()} = 360 a pick`); }
  const p7 = G.gatePicks(s.pickSet, 7, site.stream(K.CONCERNS['gate.pick']), { centre: site.centre });
  const p12 = G.gatePicks(s.pickSet, 12, site.stream(K.CONCERNS['gate.pick']), { centre: site.centre });
  say(JSON.stringify(p12.slice(0, 7)) === JSON.stringify(p7), 'picks: 7 is a prefix of 12');
  say(JSON.stringify(s.picks.map((p: any) => p.node)) === JSON.stringify(p7.slice(0, s.picks.length).map((p: any) => p.node)) || s.report.gateRungs.length > 0, 'picks: the slice\'s picks are the stream\'s');
  // a candidate added: every interior land node next to a taken pick that is no candidate yet, one at a time
  const cands = new Set(G.pickCandidates(s.pickSet)); const lat = s.lattice; let tried = 0; let moved = 0; let won = 0;
  for (const pk of p7) for (let d = 0; d < 6; d += 1) {
    const v = lat.adjacency[6 * pk.node + d];
    if (v === -1 || cands.has(v) || lat.interior[v] !== 1 || lat.water[v] === 1) continue;
    const more = { ...s.pickSet, contourEdges: [...s.pickSet.contourEdges, [v, pk.node]] };
    const q = G.gatePicks(more, 7, site.stream(K.CONCERNS['gate.pick']), { centre: site.centre });
    tried += 1;
    if (q.some((x: any) => x.node === v)) { won += 1; continue; }
    if (JSON.stringify(q.map((x: any) => x.node)) !== JSON.stringify(p7.map((x: any) => x.node))) moved += 1;
  }
  say(tried > 0 && moved === 0, `picks: ${tried} candidates added beside a pick (${won} of them won a pick themselves and are set aside): ${moved} changed another pick`);
  // stability as the land grows 220 -> 222 ha: gates by bearing
  let all = 0; let off = 0;
  for (let seed = 1; seed <= 10; seed += 1) {
    const a = L.s3Slice(L.flatFixture(seed, { walledHa: 220 })); const b = L.s3Slice(L.flatFixture(seed, { walledHa: 222 }));
    const bear = (x: any) => x.gates.map((g: any) => Math.atan2(g.at.y, g.at.x) * 180 / Math.PI);
    const bb = bear(b);
    for (const v of bear(a)) { all += 1; const near = Math.min(...bb.map((w: number) => Math.abs(((v - w + 540) % 360) - 180))); if (near > 3) off += 1; }
  }
  console.log(`info picks: flat CITY 1-10, walled 220 -> 222 ha: ${off} of ${all} first-wall gates stand more than 3 degrees from every gate of the other`);
}

// ---- P4: withGatesAt -----------------------------------------------------------------------------------------------------------
{
  let towns = 0; let gatesSeen = 0;
  for (let seed = 1; seed <= 12; seed += 1) {
    const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30 }));
    const before = JSON.stringify([s.gates, s.gateSites, s.destinations, s.routes, s.levelSet.outline, s.threshold]);
    const same = SL.withGatesAt(s, s.gates.map((g: any) => g.at));
    say(same.ok && JSON.stringify(same.value) === JSON.stringify(s) && same.value !== s, `withGatesAt seed ${seed}: the gates' own points give an equal slice`);
    // slide each gate outward to the midpoint of the next edge of its route, and inward by one edge on odd ordinals
    const pts = s.gates.map((g: any) => { const r = s.routes.find((q: any) => q.ordinal === g.ordinal); const k = g.ordinal % 2 === 0 ? Math.min(g.routeIndex + 1, r.nodes.length - 2) : Math.max(0, g.routeIndex - 1); const a = s.lattice.points[r.nodes[k]]; const b = s.lattice.points[r.nodes[k + 1]]; return { p: { x: Math.round((a.x + b.x) / 2), y: Math.round((a.y + b.y) / 2) }, k, r }; });
    const out = SL.withGatesAt(s, pts.map((q: any) => q.p));
    let good = out.ok && out.value.gates.length === s.gates.length;
    if (out.ok) for (const [i, g] of out.value.gates.entries()) {
      const { p, k, r } = pts[i]; const d = out.value.destinations.find((q: any) => q.id === `gate:${g.ordinal}`);
      const one = g.at.x === p.x && g.at.y === p.y && out.value.gateSites[i].at.x === p.x && out.value.gateSites[i].at.y === p.y && d.at.x === p.x && d.at.y === p.y;
      const edge = g.routeIndex === k && g.edge[0] === r.nodes[k] && g.edge[1] === r.nodes[k + 1];
      const rest = g.bearingCdeg === s.gates[i].bearingCdeg && g.ordinal === s.gates[i].ordinal && out.value.gateSites[i].bearingCdeg === s.gateSites[i].bearingCdeg;
      if (!(one && edge && rest)) { good = false; console.log('   gate', i, { one, edge, rest, k, got: g.routeIndex }); }
      gatesSeen += 1;
    }
    say(good, `withGatesAt seed ${seed}: each gate slid by an edge: one point in four places, its edge and index, bearings kept`);
    say(out.ok && out.value.levelSet === s.levelSet && out.value.field === s.field && out.value.threshold === s.threshold && out.value.routes === s.routes && out.value.picks === s.picks && JSON.stringify(out.value.destinations.filter((d: any) => d.kind !== 'gate')) === JSON.stringify(s.destinations.filter((d: any) => d.kind !== 'gate')), `withGatesAt seed ${seed}: the set, T, the threshold, the routes and the plaza's destinations stay`);
    say(JSON.stringify([s.gates, s.gateSites, s.destinations, s.routes, s.levelSet.outline, s.threshold]) === before, `withGatesAt seed ${seed}: the given slice is not written`);
    // on a node of the route: the lower index
    const g0 = s.gates[0]; const r0 = s.routes.find((q: any) => q.ordinal === g0.ordinal); const kn = Math.min(g0.routeIndex + 1, r0.nodes.length - 2);
    const onNode = SL.withGatesAt(s, s.gates.map((g: any, i: number) => (i === 0 ? s.lattice.points[r0.nodes[kn]] : g.at)));
    say(onNode.ok && onNode.value.gates[0].routeIndex === kn - 1, `withGatesAt seed ${seed}: on a node the lower edge`, onNode.ok ? `index ${onNode.value.gates[0].routeIndex}, node at ${kn}` : onNode.code);
    // beside the route: perpendicular offsets from the midpoint of the gate's edge
    const a = s.lattice.points[g0.edge[0]]; const b = s.lattice.points[g0.edge[1]]; const len = Math.hypot(b.x - a.x, b.y - a.y); const nx = -(b.y - a.y) / len; const ny = (b.x - a.x) / len;
    const off = (cm: number) => ({ x: Math.round((a.x + b.x) / 2 + nx * cm), y: Math.round((a.y + b.y) / 2 + ny * cm) });
    let near: any; let far: any; let threw = '';
    try { near = SL.withGatesAt(s, s.gates.map((g: any, i: number) => (i === 0 ? off(58) : g.at))); far = SL.withGatesAt(s, s.gates.map((g: any, i: number) => (i === 0 ? off(63) : g.at))); } catch (e) { threw = String(e); }
    say(threw === '' && near.ok && near.value.gates[0].routeIndex === g0.routeIndex && !far.ok && far.code === 'E_INVARIANT', `withGatesAt seed ${seed}: 58 cm beside its route is taken, 63 cm a typed failure`, threw || (far.ok ? 'far taken' : far.code));
    let short: any; try { short = SL.withGatesAt(s, s.gates.slice(1).map((g: any) => g.at)); } catch (e) { threw = String(e); }
    say(threw === '' && !short.ok, `withGatesAt seed ${seed}: a short list refused by type`);
    towns += 1;
  }
  console.log(`info withGatesAt: ${towns} towns, ${gatesSeen} gates slid`);
}
console.log(fails === 0 ? 'OWN PROBES: all ok' : `OWN PROBES: ${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
