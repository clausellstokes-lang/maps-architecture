import sys
p=sys.argv[1]+'/packages/layout/src/siting/course.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("d: number, may: (u: number, v: number) => boolean): readonly number[] {\n  const steps","d: number, may: (u: number, v: number) => boolean, amiss: (nodes: readonly number[]) => number = () => 0): readonly number[] {\n  const steps")
r("  return new Set(all).size === all.length ? all : nodes;","  return new Set(all).size === all.length && amiss(all) <= amiss(nodes) ? all : nodes;")
r("    const inwards = straightOn(lattice, [...inner.nodes].reverse(), d < 3 ? d + 3 : d - 3, may(1));\n    const nodes = [...[...inwards].reverse(), ...straightOn(lattice, outer.nodes, d, may(0))];",
"    const inwards = straightOn(lattice, [...inner.nodes].reverse(), d < 3 ? d + 3 : d - 3, may(1), besideIt);\n    const nodes = [...[...inwards].reverse(), ...straightOn(lattice, outer.nodes, d, may(0))];")
r("  /** One part laid on side","  /** How many of `nodes` stand beside the boundary. */\n  const besideIt = (nodes: readonly number[]): number => nodes.filter((v) => steps[v] === 1).length;\n  /** One part laid on side")
r("(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES)).filter((v) => steps[v] === 1).length;","besideIt(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES));")
r("best.off === 0)) return { ...best, settled: 0 };","best.off === 0)) return { nodes: part, middles, bends: best.bends, settled: 0 };")
r("  return { ...best, settled };","  return { nodes: best.nodes, middles: best.middles, bends: best.bends, settled };")
open(p,'w').write(s)
