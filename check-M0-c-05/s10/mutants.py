#!/usr/bin/env python3
"""check/M0-c-05-close-s10: the checker's own mutants of growth/legality.ts. `mutants.py apply <id> <plat mirror>` / `restore <plat mirror>` / `list`.
Each mutant: an exact text that occurs exactly once in the tree's file, and its replacement; the mirror's file is restored from mirror T."""
import sys, shutil
S = '/home/user/maps-scratch/waves/check-M0-c-05/s10/'
LE = 'packages/layout/src/growth/legality.ts'
M = {
 'm01': ('length: the leg is as long as the whole step', "L: left, maxTurn: quot(left,", "L, maxTurn: quot(left,"),
 'm02': ('reach: snapShare of the whole step', "const reach = r.snapShare * g.L;", "const reach = r.snapShare * L;"),
 'm03': ('side: the near miss is ahead of the step\'s start', "if ((foot.at.x - start.x) * g.dir.x + (foot.at.y - start.y) * g.dir.y <= 0) continue;", "if ((foot.at.x - at.x) * dir.x + (foot.at.y - at.y) * dir.y <= 0) continue;"),
 'm04': ('side: the square foot may lie behind the leg\'s start', "    if (v.x * dir.x + v.y * dir.y <= 0) continue;\n    const turn = dmath.atan2(Math.abs(dir.x * v.y", "    const turn = dmath.atan2(Math.abs(dir.x * v.y"),
 'm05': ('start: the leg begins at the step\'s start (foot, side, blocked, ignored read from there)', "return { c: { ...c, at: from }, dir: seg,", "return { c: { ...c }, dir: seg,"),
 'm06': ('turn: the whole step\'s greatest turn', "maxTurn: quot(left, r.minRadiusCm(c.class), 'length', 'curvature limit') };", "maxTurn };"),
 'm07': ('angle: the near miss\'s angle read on the line from the step\'s start', "const v = sub(bestAt, start);", "const v = sub(bestAt, at);"),
 'm08': ('blocked: the path asked is the straight line from the step\'s start', "&& !blocked(ctx.index, g.c, foot, i);", "&& !blocked(ctx.index, c, foot, i);"),
 'm09': ('heading: handed back as that of the line from the step\'s start', "      h = dmath.atan2(v.y, v.x);\n      if (g.c !== c) bend = g.c.at;", "      h = dmath.atan2(foot.y - at.y, foot.x - at.x);\n      if (g.c !== c) bend = g.c.at;"),
 'm10': ('the first crossing taken for the last', "const from = crossings[crossings.length - 1].at;", "const from = crossings[0].at;"),
 'm11': ('the clearance on the straight line', "const path = (bend === null ?", "const path = (bend === null || at !== null ?"),
 'm12': ('the clearance on the leg from the crossing alone', "[[at, bend] as const, [bend, toL] as const]", "[[bend, toL] as const]"),
 'm13': ('the clearance on the leg to the crossing alone', "[[at, bend] as const, [bend, toL] as const]", "[[at, bend] as const]"),
 'm14': ('the leg may leave its crossing under the legal angle', "(g.c === c || leavesFlat(ctx.index, g.c, sub(foot, g.c.at), r.legalAngle) === null) && !blocked", "!blocked"),
 'm15': ('a foot beside the crossing is joined all the same (point 1 open)', "if (g.c !== c && v.x * v.x + v.y * v.y < DRAWN_TOGETHER * DRAWN_TOGETHER) {", "if (g.c !== c && v.x * v.x + v.y * v.y < 0) {"),
 'm16': ('the distance of point 1 at 30 cm', "v.x * v.x + v.y * v.y < DRAWN_TOGETHER * DRAWN_TOGETHER) {", "v.x * v.x + v.y * v.y < 30 * 30) {"),
 'm17': ('the distance of point 1 at 60 cm', "v.x * v.x + v.y * v.y < DRAWN_TOGETHER * DRAWN_TOGETHER) {", "v.x * v.x + v.y * v.y < 60 * 60) {"),
 'm18': ('the step ends on the FIRST way crossed, not the last', "      metFeature = crossed[crossings.length].i;\n      to = crossed[crossings.length].pt;", "      metFeature = crossed[0].i;\n      to = crossed[0].pt;"),
 'm19': ('the step that ends on the way crossed keeps `nearMiss` and the foot\'s way', "      to = crossed[crossings.length].pt;\n      via = 'hit';", "      to = crossed[crossings.length].pt;"),
 'm20': ('the crossings before the last are dropped where the end is moved', "      if (g.c !== c) bend = g.c.at;", "      if (g.c !== c) {\n        bend = g.c.at;\n        crossings.splice(0, crossings.length - 1);\n      }"),
 'm21': ('near miss: the ways ignored are those that hold the step\'s start', "ignored(f, g.c) || crossings.some((x) => x.way === f.way)) continue;", "ignored(f, c) || crossings.some((x) => x.way === f.way)) continue;"),
 'm22': ('near miss: the arms at the foot skipped as from the step\'s start', "(x) => ignored(x, g.c)) && open(g, bestAt, best)", "(x) => ignored(x, c)) && open(g, bestAt, best)"),
 'm23': ('the meeting\'s square foot within the whole step\'s length', "const sq = squareFoot(f, g, g.L, r.legalAngle, ctx.index);", "const sq = squareFoot(f, g, L, r.legalAngle, ctx.index);"),
 'm24': ('the near miss\'s square foot within the whole step\'s length and reach', "const sq = squareFoot(f, g, g.L + reach, r.legalAngle, ctx.index);", "const sq = squareFoot(f, g, L + r.snapShare * L, r.legalAngle, ctx.index);"),
 'm25': ('the meeting\'s square foot read from the step\'s start, as before the round', "      const g = leg();\n      const sq = squareFoot(f, g, g.L, r.legalAngle, ctx.index);", "      const g: Leg = { c, dir, L, maxTurn };\n      const sq = squareFoot(f, g, g.L, r.legalAngle, ctx.index);"),
 'm26': ('the near miss read from the step\'s start, as before the round', "    const g = leg();\n    const start = g.c.at;", "    const g: Leg = { c, dir, L, maxTurn };\n    const start = g.c.at;"),
 'm27': ('the leg\'s line is the heading, not the line a snapped step runs on', "at: from }, dir: seg, L: left,", "at: from }, dir, L: left,"),
 'm28': ('what is left may be negative (no floor at 0)', "const left = Math.max(0, L - Math.sqrt(", "const left = (L - Math.sqrt("),
 'm29': ('the box of the clearance without the crossing', "const mid = bend ?? at;", "const mid = at;"),
 'm30': ('the bend is not recorded for the meeting\'s square foot or the near miss: the heading is the leg\'s, the clearance the straight line\'s', "      if (g.c !== c) bend = g.c.at;", ""),
 'm31': ('the turn at the crossing unbounded for the square foot', "if (turn > maxTurn || !(L > 0)) continue;", "if (!(L > 0)) continue;"),
 'm32': ('the leg\'s legal angle at the way joined read on the step\'s own line', "if (vv >= 1 && lineAngle(v, sub(f.b, f.a)) >= r.legalAngle && armsSquare(ctx.index, bestAt, v,", "if (vv >= 1 && lineAngle(seg, sub(f.b, f.a)) >= r.legalAngle && armsSquare(ctx.index, bestAt, v,"),
}
def main():
    cmd = sys.argv[1]
    if cmd == 'list':
        for k, (why, _, _) in M.items(): print(f'{k}\t{why}')
        return
    if cmd == 'restore':
        shutil.copyfile(S + 'T/plat/' + LE, sys.argv[2] + '/' + LE); return
    if cmd == 'apply':
        mid, mirror = sys.argv[2], sys.argv[3]
        if mid == 'base':
            shutil.copyfile(S + 'legality.base.ts', mirror + '/' + LE); return
        why, old, new = M[mid]
        t = open(S + 'T/plat/' + LE).read()
        if t.count(old) != 1: sys.exit(f'{mid}: the text occurs {t.count(old)} times')
        open(mirror + '/' + LE, 'w').write(t.replace(old, new)); return
main()
