// made rivers and lakes for LINE 4: keep-only-chosen water ("filter") as levelSet has it, against "add" (every spanned water node)
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const Rd: any = await import(`${plat}/packages/layout/src/siting/rounded.ts`);
const big = 200_000;
const P = (x: number, y: number) => ({ x, y });
for (const w of [6_000, 10_000, 20_000]) for (const x0 of [-15_000, 5_000, 10_000]) {
  const band = [P(x0, -big), P(x0 + w, -big), P(x0 + w, big), P(x0, big)];
  const water = { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, 0), b: P(x0 + w, 0) }] };
  const s = L.s3Slice(L.flatFixture(3, { frameAreaHa: 900, walledHa: 100, water }), { requestedN: 3 });
  const f = s.field; const t = s.threshold.t; const La = s.lattice;
  const show = (set: any): string => {
    // crossings of the river: runs of contour from W bank to E
    const banks = set.contour.filter((p: any) => p.x < x0 || p.x > x0 + w).map((p: any) => (p.x < x0 ? 'W' : 'E'));
    let runs = 0; banks.forEach((b: string, k: number) => { if (b !== banks[(k + banks.length - 1) % banks.length]) runs += 1; });
    let wet = 0; let lost = 0; let maxWet = 0;
    for (let i = 0; i < La.points.length; i++) { if (La.water[i] === 1 && set.selected[i] === 1) { wet++; maxWet = Math.max(maxWet, Math.abs(La.points[i].y)); } if (La.water[i] === 0 && La.interior[i] === 1 && f.T[i] <= t && !L.insideRing(set.contour, La.points[i])) lost++; }
    let dry = 0; for (let i = 0; i < La.points.length; i++) if (La.water[i] === 0 && set.selected[i] === 1) dry = Math.max(dry, Math.abs(La.points[i].y));
    return `rings ${set.rings} runs ${runs} wet ${wet} lost ${lost} wetY ${Math.round(maxWet / 100)} dryY ${Math.round(dry / 100)} filled ${set.filled}`;
  };
  const plain = L.levelSet(f, t); const span = L.levelSet(f, t, { spanReachCm: 15_000 });
  const share = Rd.landShare(f, plain.selected, 15_000); const sp = Rd.spannedWater(f, plain.selected, 15_000);
  let more = 0; let kept = 0; for (let i = 0; i < share.length; i++) if (La.water[i] === 1 && sp[i] === 1 && share[i] >= 0.5) { if (plain.selected[i] === 1) kept++; else more++; }
  console.log(`w ${w / 100} x0 ${x0 / 100}: plain ${show(plain)} | span ${show(span)} | nodes the add rule takes beyond: ${more} of ${kept + more}`);
}
