#!/usr/bin/env python3
"""mutants.py apply <id> <mirror plat dir> | restore <mirror plat dir> | list — each mutant one exact replacement (asserted unique)."""
import sys, shutil, os
S = 'packages/layout/src/siting/'
TREE = '/home/user/maps-architecture/plat/'
M = {
 'M0':  ('slice.ts', "    if (!nearShore(lattice, g.at, GATE_CLEAR_CM)) {\n      placed.push(g);", "    if (true) {\n      placed.push(g);", 'pinGates moves no gate (the fix off in finish)'),
 'M1':  ('gates.ts', "export const GATE_CLEAR_CM = LATTICE.attractCm + 1;", "export const GATE_CLEAR_CM = LATTICE.attractCm - 1;", 'the distance compared with 25 cm'),
 'M2':  ('gates.ts', "export const GATE_CLEAR_CM = LATTICE.attractCm + 1;", "export const GATE_CLEAR_CM = LATTICE.attractCm;", 'the distance 26 cm (no +1)'),
 'M3':  ('slice.ts', "    set = { ...set, outline: moved(at) as LatticePoint[] };\n", "", "the outline's vertex left behind"),
 'M4':  ('slice.ts', "const gateSites: GateSite[] = gates.map((g) =>", "const gateSites: GateSite[] = (b.gates.filter((g) => g !== null) as Gate[]).map((g) =>", 'the gate site left behind'),
 'M5':  ('slice.ts', "  for (const g of gates) destinations.push(", "  for (const g of b.gates.filter((q) => q !== null) as Gate[]) destinations.push(", 'the destination left behind'),
 'M6':  ('gates.ts', "for (const step of [-s, s]) {", "for (const step of [-s]) {", 'the first direction only (inward)'),
 'M7':  ('gates.ts', "for (const step of [-s, s]) {", "for (const step of [s]) {", 'one direction only (outward)'),
 'M8':  ('levelset.ts', "selectionOf(set.field, set.t, keepClear).g, keepClear) ? outline : null;", "selectionOf(set.field, set.t, keepClear).g, keepClear) ? outline : outline;", "the outline's check dropped (the fall-back to the next point)"),
 'M9':  ('slice.ts', "resolveOffDecks(lattice, p, b.set.selected, limit, shut.get(r.ordinal))", "resolveOffDecks(lattice, p, b.set.selected, limit)", 'the hugging edge not blocked in the re-solve'),
 'M10': ('slice.ts', "shut.set(stuck.ordinal, [...(shut.get(stuck.ordinal) ?? []), stuck.edge]);", "shut.set(stuck.ordinal, [stuck.edge]);", 'the shut edges not kept over the attempts'),
 'M11': ('slice.ts', "      if (stuck !== null) {\n        k = b.gates.indexOf(stuck);", "      if (stuck !== null && lattice.points.length < 0) {\n        k = b.gates.indexOf(stuck);", "the loop's question dropped (asked only in finish)"),
 'M12': ('gates.ts', "if (!nearShore(lattice, p, GATE_CLEAR_CM) && !inWater(lattice, p) && keeps(p)) return p;", "if (!nearShore(lattice, p, GATE_CLEAR_CM) && keeps(p)) return p;", 'clearPoint without the water test'),
 'M13': ('routes.ts', "if (shut.some(([a, b]) => (a === u && b === v) || (a === v && b === u))) weights[e] = Infinity;", "if (shut.some(([a, b]) => a === v && b === u)) weights[e] = Infinity;", 'the edge shut inwards only (its outward direction left open)'),
 'M14': ('gates.ts', "for (const step of [-s, s]) {", "for (const step of [s, -s]) {", 'the tie taken outwards'),
 'M15': ('slice.ts', "movedOutline(set, g.at, p, reservedRings(lattice))", "movedOutline(set, g.at, p)", "the moved outline without the plaza's rings"),
 'M16': ('slice.ts', "      resolves.set(r.ordinal, tried + 1);\n      const p = picks.find((q) => q.ordinal === r.ordinal) as GatePick;\n      const again = tried < GATE_REDRAWS ? resolveOffDecks(lattice, p, b.set.selected, limit, shut.get(r.ordinal))", "      if (inWater(lattice, (b.gates[k] as Gate).at)) resolves.set(r.ordinal, tried + 1);\n      const p = picks.find((q) => q.ordinal === r.ordinal) as GatePick;\n      const again = tried < GATE_REDRAWS ? resolveOffDecks(lattice, p, b.set.selected, limit, shut.get(r.ordinal))", 'a shore re-solve not counted against the cap of three'),
 'M17': ('lattice.ts', "  const c2 = cm * cm;\n  for (const face of lattice.costs.water.faces) {", "  const c2 = cm * cm;\n  for (const face of lattice.costs.water.faces.slice(0, 1)) {", 'nearShore reads the first water face only'),
 'M18': ('gates.ts', "      if (s >= (step < 0 ? inward : outward)) continue;\n", "", 'the walk not kept between the nodes of the edge'),
 'M19': ('slice.ts', "    let k = b.gates.findIndex((g) => g !== null && inWater(lattice, g.at));\n    if (k === -1 && b.gates.some(", "    let k = b.gates.findIndex((g) => g !== null && inWater(lattice, g.at));\n    if (b.gates.some(", 'the shore asked before a gate in the water is dealt with (k overwritten)'),
 'M20': ('lattice.ts', "if (distToSegment2(p, face[i], face[i + 1 === face.length ? 0 : i + 1]) <= c2) return true;", "if (distToSegment2(p, face[i], face[i + 1]) <= c2) return true;", "nearShore skips the face's closing side"),
}
def main():
    cmd = sys.argv[1]
    if cmd == 'list':
        for k, v in M.items(): print(k, '|', v[0], '|', v[3])
        return
    if cmd == 'apply':
        mid, plat = sys.argv[2], sys.argv[3].rstrip('/') + '/'
        f, old, new, _ = M[mid]
        p = plat + S + f
        src = open(p).read()
        assert src == open(TREE + S + f).read(), 'mirror file is not the tree file before the mutation: ' + p
        assert src.count(old) == 1, f'{mid}: {src.count(old)} matches'
        open(p, 'w').write(src.replace(old, new))
        print('applied', mid, f)
    if cmd == 'restore':
        plat = sys.argv[2].rstrip('/') + '/'
        for f in ('gates.ts', 'lattice.ts', 'levelset.ts', 'routes.ts', 'slice.ts', 'types.ts'):
            shutil.copyfile(TREE + S + f, plat + S + f)
        print('restored')
main()
