const [root, kind, a, b] = process.argv.slice(2);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const C = await import(`${root}/packages/layout/test/growth/s5ab/checks.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const bp = kind === 'relief3000' ? F.RELIEF_3000 : F.testSized(F.RELIEF_60);
for (let s = Number(a); s <= Number(b); s++) {
  try {
    const st = F.deriveToS5(bp, s, 'default'); L.mainRoadsStep(st, 2, L.mainRoadStream(st.slice)); const t = L.traceStep(st, 2); if (!t.ok) { console.log(kind, s, t.code); continue; }
    const c = st.stages[1].trace.traced.report.course; if (c.laid && c.furtherCrossings === 0) continue;
    const plat = st.kernel.plat(st.key); const ways = S.roleEdges(plat, 'way'); const wall = C.closedRing(S.roleEdges(plat, 'wall').get('enceinte:2') ?? []); const gates = st.stages[1].gates.map((g: any) => S.verticesWith(plat, 'gate', g.id)[0]).filter(Boolean);
    const off = [...ways].filter(([, e]: any) => C.passesOffGates([e], wall, gates).size > 0).map(([id]: any) => `${id}${st.stages[1].gates.some((g: any) => g.way === id) ? ' has a gate' : ' no gate'}`);
    console.log(kind, s, c.laid, c.furtherCrossings, c.why, off.join('; '));
  } catch (e) { console.log(kind, s, String(e).slice(0, 100)); }
}
console.log('done');
