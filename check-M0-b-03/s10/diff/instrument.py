#!/usr/bin/env python3
"""check/M0-b-03-close-s10, re-entry 1: a DIFFERENTIAL copy of plan/town.ts in the MIRROR (never the tree). Behaviour is the
tree's; beside each reading it also computes what the surviving mutants K1c K1d K1e K4b K6b K8i would have answered and
counts the calls where that differs (globalThis.__s10diff). `python3 mutants.py restore` puts the tree's file back."""
import sys
M='/home/user/maps-scratch/waves/check-M0-b-03/s10/mirror/packages/layout/src/infill/plan/town.ts'
T='/home/user/maps-architecture/plat/packages/layout/src/infill/plan/town.ts'
s=open(T).read()
def rep(old,new):
    global s
    assert s.count(old)==1, old
    s=s.replace(old,new)
rep("function check(holds: boolean, why: string): asserts holds {",
"""const DIFF: Record<string, number> = ((globalThis as { __s10diff?: Record<string, number> }).__s10diff ??= {});
const bump = (k: string): void => { DIFF[k] = (DIFF[k] ?? 0) + 1; };
function check(holds: boolean, why: string): asserts holds {""")
# waysOf: K1d
rep("""  for (const rows of edges) for (const r of rows) if (r.role === 'way' && r.ordinal === 0 && (r.level === 1 || widths.has(r.entity))) ids.add(r.entity);
  return [...ids].sort(compareKeys);""",
"""  for (const rows of edges) for (const r of rows) if (r.role === 'way' && r.ordinal === 0 && (r.level === 1 || widths.has(r.entity))) ids.add(r.entity);
  const alt = new Set<Id>();
  for (const rows of edges) for (const r of rows) if (r.role === 'way' && (r.level === 1 || widths.has(r.entity))) alt.add(r.entity);
  bump('waysOf');
  if (alt.size !== ids.size) bump('K1d');
  return [...ids].sort(compareKeys);""")
# junctionAmong: K4b K1e K1c
rep("""  const count = new Map<string, number>();
  for (const rows of edges) {
    for (const r of rows) {
      if (r.level !== 1 || r.ordinal !== 0 || (r.role === 'way' && r.entity === way)) continue;
      const k = `${r.role}:${r.entity}`;
      count.set(k, (count.get(k) ?? 0) + 1);
    }
  }
  return [...count.values()].some((n) => n >= 2) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));""",
"""  const tally = (zero: boolean, anyOrdinal: boolean): Map<string, number> => {
    const count = new Map<string, number>();
    for (const rows of edges) {
      for (const r of rows) {
        if ((zero ? r.level > 1 : r.level !== 1) || (!anyOrdinal && r.ordinal !== 0) || (r.role === 'way' && r.entity === way)) continue;
        const k = `${r.role}:${r.entity}`;
        count.set(k, (count.get(k) ?? 0) + 1);
      }
    }
    return count;
  };
  const verdict = (count: Map<string, number>, min: number): boolean => [...count.values()].some((n) => n >= min) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));
  const real = verdict(tally(false, false), 2);
  bump('junctionAmong');
  if (real) bump('junctionAmong.true');
  if (verdict(tally(false, false), 1) !== real) bump('K4b');
  if (verdict(tally(false, true), 2) !== real) bump('K1e');
  if (verdict(tally(true, false), 2) !== real) bump('K1c');
  return real;""")
# portalsOnLine: K8i
rep("""  const on = l.seams.flatMap((s) => town.seams[s].portals).filter((q) => l.runs.some((r) => r.points.some((z) => same(z, q.at))));
  return [...new Set([...own, ...on])];""",
"""  const all = l.seams.flatMap((s) => town.seams[s].portals);
  const on = all.filter((q) => l.runs.some((r) => r.points.some((z) => same(z, q.at))));
  bump('portalsOnLine');
  if (new Set([...own, ...all]).size !== new Set([...own, ...on]).size) bump('K8i');
  return [...new Set([...own, ...on])];""")
# lengthened: K6b
rep("""  return out.sort((a, b) => before(a.points[0], b.points[0]) || before(a.points[1], b.points[1]));""",
"""  const unsorted = out.slice();
  out.sort((a, b) => before(a.points[0], b.points[0]) || before(a.points[1], b.points[1]));
  bump('lengthened');
  if (runs.length > 1) bump('lengthened.multiRun');
  if (runs.some((r, i) => r.closed && out.indexOf(r) < 0 && runs[i] === r)) bump('lengthened.closed');
  if (out.some((r, i) => r !== unsorted[i])) bump('K6b');
  return out;""")
open(M,'w').write(s)
print('instrumented', M)
