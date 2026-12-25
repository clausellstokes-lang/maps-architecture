import sys
p=sys.argv[1]+'/packages/layout/src/siting/course.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("""  /** The limit of route.nodes, for each search (default unbounded). */
  readonly limit?: number;
}

/**
 * The course `part`""","""  /** How many of a course's nodes stand where it should not run (`layCourses`: beside the boundary, away from the gate). */
  readonly amiss?: (nodes: readonly number[]) => number;
  /** The limit of route.nodes, for each search (default unbounded). */
  readonly limit?: number;
}

/**
 * The course `part`""")
r(" * The course `part` (lattice nodes) laid again under `weight` where it comes near itself or turns back, its ends kept: at a\n * price on every turn-back, dearer while legs stay near, the best of all kept — less near length, then fewer turn-backs, then\n * the earlier, `part` first of them."," * The course `part` (lattice nodes) laid again under `weight` where it comes near itself, turns back or has nodes `amiss`, its ends\n * kept: at a price on every turn-back, dearer while legs stay near, the best of all kept — less near length, then fewer turn-backs,\n * then fewer nodes amiss, then the earlier, `part` first of them.")
r("A course with neither fault stands","A course with none of the faults stands")
r("middles = [], limit = Infinity } = opts;\n  const { points }","middles = [], amiss = () => 0, limit = Infinity } = opts;\n  const { points }")
r("  let best = { nodes: part, middles, bends: measured(part, middles) };\n  if (part.length < 2 || (best.bends.nearCm === 0 && best.bends.turnBacks === 0))","  let best = { nodes: part, middles, bends: measured(part, middles), off: amiss(part) };\n  if (part.length < 2 || (best.bends.nearCm === 0 && best.bends.turnBacks === 0 && best.off === 0))")
r("    if (bends.nearCm < best.bends.nearCm || (bends.nearCm === best.bends.nearCm && bends.turnBacks < best.bends.turnBacks)) best = { nodes: found.nodes, middles: found.middles, bends };","    const off = amiss(found.nodes);\n    const less = bends.nearCm - best.bends.nearCm || bends.turnBacks - best.bends.turnBacks || off - best.off;\n    if (less < 0) best = { nodes: found.nodes, middles: found.middles, bends, off };")
r("    return calmCourse(lattice, weight, part, { nearCm, before, after, middles, limit });","""    // Beyond the gate's corridor a course keeps off the nodes beside the boundary, where the wall's strips lie.
    const amiss = (nodes: readonly number[]): number => (side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES)).filter((v) => steps[v] === 1).length;
    return calmCourse(lattice, weight, part, { nearCm, before, after, middles, amiss, limit });""")
r("/** What an edge into a node costs by","/** The nodes on either side of a gate that its corridor through the strips holds. */\nconst CORRIDOR_NODES = 5;\n/** What an edge into a node costs by")
open(p,'w').write(s)
