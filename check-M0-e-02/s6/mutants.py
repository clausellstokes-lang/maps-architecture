#!/usr/bin/env python3
# mutants.py <mirror plat dir> <mutant id>: applies ONE targeted mutant to the mirror's hydro sources (exact, unique
# replacements on the pristine text); `mutants.py --list` prints the ids. check/M0-e-02-close-s6's own.
import sys
P='/home/user/maps-scratch/waves/check-M0-e-02/s6/pristine/'
LOOP_IF="    if (eased > out[v]) out[v] = eased;\n"
EASED="    const eased = Math.round(out[v + 1] - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v]));\n"
LOOP="  for (let v = out.length - 2; v >= 0; v -= 1) {\n"+EASED+LOOP_IF+"  }\n"
CALL="  const out = easeWidths(law, arcs);\n"
WP="      const widths = widthProfile(field, params, p.course, p.corridor, p.band, cellCm, p.mouth);\n      profiles.push(widths);\n"
CARVE="      carves.push({ course: p.course, halfWidthCm: widths.map((w) => w * 0.5) });\n"
FN="export function easeWidths("
FLAG="let EASE_ON = true;\n"
TAIL="    }\n  }\n  return out;\n}\n\n/** The S1 (3) strategy"
EST="      out[v] = Math.round(out[v] * (1 + (ESTUARY_FACTOR - 1) * share));\n"
FLAGGED=[(FN, FLAG+FN), (CALL, "  const out = EASE_ON ? easeWidths(law, arcs) : [...law];\n")]
LAWW="      EASE_ON = false;\n      const lawWidths = widthProfile(field, params, p.course, p.corridor, p.band, cellCm, p.mouth);\n      EASE_ON = true;\n"
M={
 'M0':  ('CONTROL: no change (must be green)', 'strategy.ts', []),
 'M1':  ('an eighth of the course taken from the full width', 'strategy.ts', [("2 * BANK_EASE_SHARE * (arcs", "BANK_EASE_SHARE * (arcs")]),
 'M2':  ('the pass run downstream: the lower width lowered', 'strategy.ts', [(LOOP, "  for (let v = 1; v < out.length; v += 1) {\n    const cap = Math.round(out[v - 1] + 2 * BANK_EASE_SHARE * (arcs[v] - arcs[v - 1]));\n    if (cap < out[v]) out[v] = cap;\n  }\n")]),
 'M3':  ('the estuary before the easing', 'strategy.ts', [(CALL, "  const out = [...law];\n"), (TAIL, "    }\n  }\n  return easeWidths(out, arcs);\n}\n\n/** The S1 (3) strategy")]),
 'M4a': ('the pass stopped at the first vertex that needs nothing (plain)', 'strategy.ts', [(LOOP_IF, LOOP_IF+"    else break;\n")]),
 'M4b': ('the pass stopped at the first vertex that needs nothing after a raise', 'strategy.ts', [(LOOP, "  let raised = false;\n  for (let v = out.length - 2; v >= 0; v -= 1) {\n"+EASED+"    if (eased > out[v]) {\n      out[v] = eased;\n      raised = true;\n    } else if (raised) break;\n  }\n")]),
 'M5':  ("the law's width of the next vertex in place of its eased one", 'strategy.ts', [("Math.round(out[v + 1] - 2 *", "Math.round(widths[v + 1] - 2 *")]),
 'M6':  ('a floor in place of the rounding', 'strategy.ts', [("const eased = Math.round(", "const eased = Math.floor(")]),
 'M7':  ("the carve handed the law's profile, the body the eased one", 'strategy.ts', FLAGGED+[(WP, WP+LAWW), (CARVE, CARVE.replace('widths.map','lawWidths.map'))]),
 'M8':  ('a tributary left out', 'strategy.ts', FLAGGED+[(WP, "      EASE_ON = p.kind !== 'tributary';\n"+WP+"      EASE_ON = true;\n")]),
 'M9':  ('no easing (the before-image)', 'strategy.ts', [(CALL, "  const out = [...law];\n")]),
 'M10': ('a ceiling in place of the rounding', 'strategy.ts', [("const eased = Math.round(", "const eased = Math.ceil(")]),
 'M11': ('the input written in place', 'strategy.ts', [("  const out = [...widths];\n", "  const out = widths as number[];\n")]),
 'M12': ('the share a quarter on each bank', 'params.ts', [("BANK_EASE_SHARE = 0.125;", "BANK_EASE_SHARE = 0.25;")]),
 'M12b':('the share a tenth on each bank', 'params.ts', [("BANK_EASE_SHARE = 0.125;", "BANK_EASE_SHARE = 0.1;")]),
 'M13': ("the body handed the law's profile, the carve the eased one", 'strategy.ts', FLAGGED+[(WP, WP.replace("      profiles.push(widths);\n","")+LAWW+"      profiles.push(lawWidths);\n")]),
 'M14': ('the river left out, tributaries eased', 'strategy.ts', FLAGGED+[(WP, "      EASE_ON = p.kind !== 'river';\n"+WP+"      EASE_ON = true;\n")]),
 'M15': ('the pass starts one vertex short of the last but one', 'strategy.ts', [("for (let v = out.length - 2; v >= 0; v -= 1) {\n"+EASED, "for (let v = out.length - 3; v >= 0; v -= 1) {\n"+EASED)]),
 'M16': ('the course read to the vertex before, not to the next', 'strategy.ts', [("(arcs[v + 1] - arcs[v]));", "(arcs[v] - arcs[v > 0 ? v - 1 : v + 1]));")]),
 'M17': ("the estuary multiplies the law's width, not the eased", 'strategy.ts', [(EST, EST.replace("Math.round(out[v] *","Math.round(law[v] *"))]),
 'M18': ('a course without a corridor left out', 'strategy.ts', [(CALL, "  const out = corridor === null ? [...law] : easeWidths(law, arcs);\n")]),
 'M19': ('the unrounded width carried up (rounded only where stored)', 'strategy.ts', [(LOOP, "  let carry = out.length > 0 ? out[out.length - 1] : 0;\n  for (let v = out.length - 2; v >= 0; v -= 1) {\n    const raw = carry - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v]);\n    if (Math.round(raw) > out[v]) {\n      out[v] = Math.round(raw);\n      carry = raw;\n    } else carry = out[v];\n  }\n")]),
}
if sys.argv[1]=='--list':
    for k,v in M.items(): print(k+'\t'+v[0])
    sys.exit(0)
plat,mid=sys.argv[1],sys.argv[2]
desc,fn,reps=M[mid]
s=open(P+fn).read()
for a,b in reps:
    assert s.count(a)==1, (mid, 'not unique or missing', a[:60], s.count(a))
    s=s.replace(a,b)
open(plat+'/packages/site/src/hydro/'+fn,'w').write(s)
print(mid, desc, 'applied to', plat)
