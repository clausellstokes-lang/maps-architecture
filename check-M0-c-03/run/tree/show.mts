const B = import.meta.resolve('@plat/layout').replace(/index\.ts$/, '');
const { joinMeetings } = await import(B + 'backbone/graph.ts');
for (const streets of [
  [[[3427, 2014], [-311, 2328], [1462, 1076]], [[405, 3246], [-1395, 761]]],
  [[[-1305, -1969], [881, -2419], [1727, 2328]], [[-1393, -1711], [1375, 171], [-1585, 114]]],
  [[[1631, 3066], [1630, 700]], [[-948, 2089], [-851, 439], [1006, -1360], [1157, 908]], [[416, 556], [2063, 1894], [1096, -486]]],
]) {
  const routes = streets.map((pts, k) => ({ id: `gate:${k}/out`, order: k, part: 'outward', class: 'through', points: pts.map(([x, y]) => ({ at: { x, y } })), spans: [], from: { kind: 'gate', id: `gate:${k}` }, to: { kind: 'bearing', bearingCdeg: 0 } }));
  console.log(JSON.stringify(joinMeetings(routes as never).map((r: any) => r.points.map((p: any) => `${p.at.x},${p.at.y}`))));
}
