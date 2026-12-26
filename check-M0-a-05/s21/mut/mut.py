#!/usr/bin/env python3
"""mut.py <plat dir> <id> : applies ONE mutant to a mirror (exact text, exactly one place each). mut.py --list prints ids."""
import sys
IC='packages/kernel/src/insert/insertChain.ts'; SR='packages/kernel/src/insert/snapRound.ts'; ST='packages/kernel/src/insert/stretch.ts'
OR='packages/kernel/test/insert/step3-5/shapeOracle.ts'; RL='packages/kernel/src/tx/relevel.ts'
WRITE="    writeShapeRows(ctx, placed);\n    return ok({ placed }, ctx.warnings);"
KNOT="    check(k.role !== SHAPE, 'a knot row is no shape row: the role is kernel-internal (§2.2 rule 3)');\n"
INV="  ctx.undo.push(() => {\n    if (before === undefined) route.delete(e);\n    else route.set(e, before);\n  });\n"
M={
 'm01':[(IC,"  if (!any) return;\n  const entities","  if (any || !any) return;\n  const entities",1)],
 'm02':[(IC,"if (own.length !== 2 || !own.some((x) => route.get(x.pair)?.has(entity) === true)) continue;","if (own.length !== 2) continue;",1)],
 'm03':[(IC,"if (!round.some((x) => x.on.some((f) => f !== e))) continue;","if (!own.every((x) => x.on.some((f) => f !== e))) continue;",1)],
 'm04':[(IC,"      .filter((h) => p.halfEdges.level[h >> 1] <= n)\n      .map((h) => ({ pair: h >> 1, on: rowsOn(p, 'edge', h).filter((r) => R.level[r] <= n).map((r) => R.entity[r]) }));","      .map((h) => ({ pair: h >> 1, on: rowsOn(p, 'edge', h).map((r) => R.entity[r]) }));",1)],
 'm05':[(IC,"if (!split(v) || p.vertices.level[v] > n) continue;","if (!split(v)) continue;",1)],
 'm06':[(IC,"compareVertices(p, path[k], path[far]) > 0)) continue;","compareVertices(p, path[k], path[far]) < 0)) continue;",1)],
 'm07':[(IC,"    spans.push([i, far], [far, j]);","    spans.push([i, far]);",1)],
 'm07b':[(IC,"    spans.push([i, far], [far, j]);","    spans.push([far, j]);",1)],
 'm08':[(IC,"      addBends(p, path, own);","      void path;",1)],
 'm09':[(IC,"      addBends(p, path, own);","      for (const q of path) own.add(q);",1)],
 'm10':[(IC,"    if (off * 10_000n <= HOT_PIXEL_CENTI_SQ * BigInt(Math.max(1, dx * dx + dy * dy))) continue;","    if (off <= 0n) continue;",1)],
 'm11':[(IC,"if (own.length !== 2 || !own.some(","if (own.length < 2 || !own.some(",1)],
 'm12':[(IC,"const entities = new Set(ctx.rows.filter((r) => !roleInfo(roleIdOf(r.role)).indexed).map((r) => r.entity));","const entities = new Set(ctx.rows.filter((r) => !roleInfo(roleIdOf(r.role)).indexed).map((r) => r.entity).slice(0, 1));",1)],
 'm13':[(IC,"        if (p.vertices.level[v] <= n) path.push(v);","        path.push(v);",1)],
 'm14':[(IC,"      if (!carriesRow(p, v, roleIdOf(SHAPE), e, 0)) due.push([v, entity]);","      due.push([v, entity]);",1)],
 'm15':[(ST,"  if (gained !== undefined) ctx.route?.set(h >> 1, gained);\n","",1)],
 'm16':[(SR,INV,"  void before;\n",1)],
 'm17':[(IC,"  for (const [v, entity] of due) addRole(p, v, { role: SHAPE, entity }, n);","  for (const [v, entity] of due) addRole(p, v, { role: SHAPE, entity }, (n > 1 ? n - 1 : n) as typeof n);",1)],
 'm19':[(IC,"      if (!round.some((x) => x.on.some((f) => f !== e))) continue;\n","",1)],
 'm20':[(IC,"if (!split(v) || p.vertices.level[v] > n) continue;","if (p.vertices.level[v] > n) continue;",1)],
 'm21':[(IC,"const entities = new Set(ctx.rows.filter((r) => !roleInfo(roleIdOf(r.role)).indexed).map((r) => r.entity));","const entities = new Set(ctx.rows.map((r) => r.entity));",1)],
 'm23':[(IC,KNOT,"",1)],
 'm24':[(IC,KNOT,"",1),(IC,"  if (!d.ok) return passOn(d);\n  const dec = d.value;","  if (!d.ok) return passOn(d);\n  for (const k of opts.knots ?? []) check(k.role !== SHAPE, 'a knot row is no shape row: the role is kernel-internal (§2.2 rule 3)');\n  const dec = d.value;",1)],
 'm30':[(IC,WRITE,"    return ok({ placed }, ctx.warnings);",1),(IC,"    const problem = wholeProblem(ctx, start);\n","    writeShapeRows(ctx, placed);\n    const problem = wholeProblem(ctx, start);\n",1)],
 'm32':[(IC,"  for (const from of stops) {\n    for (const first of onRoute(from)) {\n      if (walked.has(first >> 1)) continue;","  for (const from of stops) {\n    for (const first of onRoute(from)) {\n      if (walked.has(first >> 1) || !placed.includes(from)) continue;",1)],
 # the oracles (LINE 2)
 'm25':[(OR,"  const out: string[] = [];\n  if (ledger.due.size === 0) return out;","  const out: string[] = [];\n  if (ledger.due.size >= 0) return out;",1)],
 'm25b':[(OR,"  return [...idleRows(p), ...missingRows(p), ...extraRows(p)];","  return [...idleRows(p), ...extraRows(p)];",1)],
 'm26':[(OR,"  if (!ledger.exact) return [];\n  return standing(p)","  if (ledger.exact || !ledger.exact) return [];\n  return standing(p)",1)],
 'm26b':[(OR,"  return [...idleRows(p), ...missingRows(p), ...extraRows(p)];","  return [...idleRows(p), ...missingRows(p)];",1)],
 'm27':[(OR,"    return why === null ? [] : [`an idle shape row: ${textOf(d)}: ${why}`];","    return why === null ? [] : [];",1)],
 'm27b':[(OR,"  return [...idleRows(p), ...missingRows(p), ...extraRows(p)];","  return [...missingRows(p), ...extraRows(p)];",1)],
 'm28':[(OR,"    else if (!rows.has(key)) out.push(`a missing shape row: ${textOf(d)}`);","    else if (!standing(p).some((s) => s.x === d.x && s.y === d.y)) out.push(`a missing shape row: ${textOf(d)}`);",1)],
 'm29':[(OR,"    if (ended(p, v, d.entity, d.level) !== null) ledger.due.delete(key);\n    else if (!rows.has(key))","    if (!rows.has(key))",1)],
 'm33':[(OR,"        if (!round.some((x) => [...x.entities].some((o) => o !== entity))) continue;\n","",1)],
 # M0-a-06's settlement off (a measurement in the mirror, LINE 4)
 'm31':[(RL,"  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));\n  if (rows.length === 0) return false;","  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));\n  if (rows.length >= 0) return false;",1)],
}
if sys.argv[1]=='--list': print(' '.join(M)); sys.exit(0)
root,mid=sys.argv[1],sys.argv[2]
for f,old,new,n in M[mid]:
    path=root+'/'+f; s=open(path,encoding='utf8').read(); c=s.count(old)
    if c!=n: print(f'{mid}: {f}: expected {n} place(s), found {c}'); sys.exit(3)
    open(path,'w',encoding='utf8').write(s.replace(old,new))
print(mid,'applied')
