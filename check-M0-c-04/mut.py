#!/usr/bin/env python3
"""mut.py <id> <mirror plat dir>: apply ONE mutant of the closing check to the mirror (exact text, exactly once each)."""
import sys
MR='packages/layout/src/growth/mainRoads.ts'; CAP='packages/layout/src/growth/capacity.ts'
APART="[...bank.rivers.map((r) => ({ ring: r.ring, cm: strips.outer })), { ring: prev, cm: bank.between ? walls.num('gateLaw', 'wallsApartM') * 100 : strips.inner + strips.outer }]"
M={
 'base':[],
 # LINE 1
 'L1a':[(MR,"stageBoundary(bank === null ? state.field : walledField(state, k, bank, held), k, site.land,","stageBoundary(state.field, k, site.land,")],
 'L1b':[(MR,"walledView(T.lattice, bank, quayCm(state.slice.site, k, bank.between), held)","walledView(T.lattice, bank, quayCm(state.slice.site, 1, bank.between), held)")],
 'L1c':[(MR,"return fieldT(view, roads, T.a, ","return fieldT(view, [], T.a, ")],
 'L1d':[(MR,APART,"[...bank.rivers.map((r) => ({ ring: r.ring, cm: strips.outer }))]")],
 'L1e':[(MR,APART,"[{ ring: prev, cm: bank.between ? walls.num('gateLaw', 'wallsApartM') * 100 : strips.inner + strips.outer }]")],
 'L1f':[(MR,"quayCm(state.slice.site, k, bank.between), held);","quayCm(state.slice.site, k, bank.between), null);")],
 'L1g':[(MR,"const room = seen.room?.map((r, i) => (held[i] === 1 && r > 0 ? Math.max(r, bank.off[i]) : r));","const room = seen.room;")],
 'L1h':[(MR,"return fieldT(view, roads, T.a, ","return fieldT(view, roads, 1, ")],
 'L1i':[(MR,"{ ring: prev, cm: bank.between ? walls.num('gateLaw', 'wallsApartM') * 100 : strips.inner + strips.outer }]","{ ring: prev, cm: strips.inner + strips.outer }]")],
 'L1j':[(MR,"    field: slice.levelSet.field,\n","    field: slice.field,\n")],
 'L1k':[(MR,"[...bank.rivers.map((r) => ({ ring: r.ring, cm: strips.outer })), {","[...bank.rivers.map((r) => ({ ring: r.ring, cm: strips.inner })), {")],
 # LINE 2
 'L2a':[(MR,"gatesByWater(byLand, frontShare(boundary.set, view),","gatesByWater(byLand, ((globalThis as any).__S1 as number) ?? 0,"),
        (MR,"  const slice = input.slice;\n  const site = slice.site;\n  const b1: StageBoundary = {","  const slice = input.slice;\n  const site = slice.site;\n  (globalThis as any).__S1 = slice.report.river?.gates?.frontShare ?? 0;\n  const b1: StageBoundary = {")],
 'L2b':[(MR,"if (lattice.interior[u] !== 1 || lattice.water[u] !== 0 || isClosed(lattice, v)) return;","if (lattice.interior[u] !== 1 || lattice.water[u] !== 0) return;")],
 'L2c':[(MR,"const n = view.room === undefined ? byLand :","const n = view.room === undefined || byLand > 0 ? byLand :")],
 'L2d':[(MR,"frontShare(boundary.set, view), site.tables.table('walls').num('gateLaw', 'waterfrontShare'));","frontShare(boundary.set, view), 0);")],
 'L2e':[(MR,"lattice.water[u] !== 0 || isClosed(lattice, v)) return;","lattice.water[u] !== 0 || isClosed(lattice, u)) return;")],
 # LINE 3
 'L3a':[(MR,"  return { lattice: { ...lattice, water, room, rim }, longBridges: long?.roads ?? [] };","  const wts = Float64Array.from(lattice.graph.weights); const gg = lattice.graph; for (let u = 0; u < gg.n; u += 1) for (let e = gg.offsets[u]; e < gg.offsets[u + 1]; e += 1) if (room[u] === 0 || room[gg.targets[e]] === 0) wts[e] = Infinity;\n  return { lattice: { ...lattice, graph: { ...lattice.graph, weights: wts }, water, room, rim }, longBridges: long?.roads ?? [] };")],
 'L3b':[(MR,"bank.off[i] < near && distToRing(lattice.points[i], wall) < near;","bank.off[i] < near;")],
 'L3c':[(MR,"const near = quayCm(site, before, bank.between) + 2 * stripWidths","const near = quayCm(site, before, bank.between) + 0 * stripWidths")],
 'L3d':[(MR,"if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;","if (lattice.water[i] === 1) continue;")],
 'L3e':[(MR,"    if (bank.wet[i] === 1) rim[i] = 1;\n",""),(MR,"    water[i] = 1;\n    rim[i] = 1;\n","    water[i] = 1;\n")],
 'L3f':[(MR,"    if (bank.wet[i] === 1) rim[i] = 1;\n","")],
 'L3p':[(MR,"    water[i] = 1;\n    rim[i] = 1;\n","    water[i] = 1;\n")],
 'L3g':[(MR,"const TOWN_BEYOND_CM = 30_000;","const TOWN_BEYOND_CM = 30_500;")],
 'L3g2':[(MR,"const TOWN_BEYOND_CM = 30_000;","const TOWN_BEYOND_CM = 29_500;")],
 'L3h':[(MR,"const lengths = decks.map((d) => (wayOver.has(d.id) ? Math.sqrt(d2(d.a, d.b)) : Infinity));","const lengths = decks.map((d) => Math.sqrt(d2(d.a, d.b)));")],
 'L3i':[(MR,"if (!onQuay && long?.nodes[i] !== 1) continue;","if (!onQuay) continue;")],
 'L3j':[(MR,"{ enclosure: state.enclosure, spanReachCm: reachCm }), longBridges };","{ enclosure: state.enclosure, spanReachCm: reachCm }), longBridges: [] };")],
 'L3k':[(CAP,"stageBoundary({ ...state.field, lattice: b.source.lattice }, k, { stagesHa },","stageBoundary(state.field, k, { stagesHa },")],
 'L3l':[(MR,"const field = lattice === null ? state.field : { ...state.field, lattice };","const field = state.field;")],
 'L3m':[(MR,"    room[i] = 0;\n    water[i] = 1;\n","    room[i] = 0;\n")],
 'L3n':[(MR,"    room[i] = 0;\n    water[i] = 1;\n","    water[i] = 1;\n")],
 'L3o':[(MR,"const near = quayCm(site, before, bank.between) + 2 *","const near = quayCm(site, 1, bank.between) + 2 *")],
 'L3q':[(MR,"const near = reached(TOWN_BEYOND_CM);","const near = reached(0);")],
 'L3t':[(MR,"const onQuay = bank.own[i] === 1 && bank.off[i] < near","const onQuay = bank.off[i] < near")],
}
if __name__=='__main__':
    mid,root=sys.argv[1],sys.argv[2]
    for f,old,new in M[mid]:
        p=f'{root}/{f}'; s=open(p).read()
        if s.count(old)!=1: sys.exit(f'{mid}: {s.count(old)} occurrences of the old text in {f}')
        open(p,'w').write(s.replace(old,new))
    print(mid,'applied',len(M[mid]))
