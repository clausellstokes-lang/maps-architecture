G,C,S='graph.ts','commit.ts','stage.ts'
X="const EX = (p: LatticePoint, q: LatticePoint, r: LatticePoint, t: LatticePoint): boolean => segmentsMeet(p, q, r, t);\n"
CONST='const TOUCH2 = TOUCH_CM * TOUCH_CM;'
# the exact reading of S5, for the mutants that put it back
OLD_X='''
function oldCrossing(course: readonly LatticePoint[]): readonly [number, number] | null {
  for (let j = 1; j + 1 < course.length; j += 1) for (let i = j - 1; i >= 0; i -= 1) {
    const [a, b, c, d] = [course[i], course[i + 1], course[j], course[j + 1]];
    const eq = (p: LatticePoint, q: LatticePoint): boolean => p.x === q.x && p.y === q.y;
    const atA = eq(a, c) || eq(a, d);
    if (atA || eq(b, c) || eq(b, d)) {
      const s = atA ? a : b; const u = atA ? b : a; const v = eq(c, s) ? d : c;
      if ((u.x - s.x) * (v.y - s.y) - (u.y - s.y) * (v.x - s.x) === 0 && (u.x - s.x) * (v.x - s.x) + (u.y - s.y) * (v.y - s.y) > 0) return [i, j];
    } else if (segmentsMeet(a, b, c, d)) return [i, j];
  }
  return null;
}
function oldMeet(p: readonly LatticePoint[], q: readonly LatticePoint[]): boolean {
  const shared: LatticePoint[] = [];
  for (const e of [p[0], p[p.length - 1]]) for (const f of [q[0], q[q.length - 1]]) if (e.x === f.x && e.y === f.y) shared.push(e);
  for (let i = 0; i + 1 < p.length; i += 1) for (let j = 0; j + 1 < q.length; j += 1) {
    const [a, b, c, d] = [p[i], p[i + 1], q[j], q[j + 1]];
    if (!segmentsMeet(a, b, c, d)) continue;
    let at = false;
    for (const e of shared) {
      const onAB = (a.x === e.x && a.y === e.y) || (b.x === e.x && b.y === e.y);
      const onCD = (c.x === e.x && c.y === e.y) || (d.x === e.x && d.y === e.y);
      if (!onAB || !onCD) continue;
      const u = a.x === e.x && a.y === e.y ? b : a; const v = c.x === e.x && c.y === e.y ? d : c;
      if (angleBetweenCdeg({ x: u.x - e.x, y: u.y - e.y }, { x: v.x - e.x, y: v.y - e.y }) > 1) at = true;
    }
    if (!at) return true;
  }
  return false;
}
'''
HEAD_C='/** The validation context: the obstacle sides'
NEAR_S='  if (s === null) return segD2(a, b, c, d) <= TOUCH2;'
NEAR_E='Math.min(footOn(u, s, v).d2, footOn(v, s, u).d2) <= TOUCH2'
SEG_LINE="  if (Math.max(a.x, b.x) + TOUCH_CM < Math.min(c.x, d.x) || Math.max(c.x, d.x) + TOUCH_CM < Math.min(a.x, b.x) || Math.max(a.y, b.y) + TOUCH_CM < Math.min(c.y, d.y) || Math.max(c.y, d.y) + TOUCH_CM < Math.min(a.y, b.y)) return false;"
IMP="import { d2, footOn, segD2, TOUCH_CM } from '../enceinte/plane.js';"
CUTGUARD='      if (out.slice(at + 1).some(isKept)) return null;\n'
SECOND='      if (out[at].pin === undefined && isKept(p)) out[at] = p;\n'
OUT='const out = moved.size > 0 ? cut && withoutCrossings(cut, clear, r.points, moved) : (cut ?? mapped);'
JOINTS=', new Set([stretch[0], stretch[stretch.length - 1]]))'
JLOOP='if ((joint(laid[m]) || joint(laid[n])) && d2(course[laid[m]], course[laid[n]]) <= 2 * TOUCH2)'
MP="""    if (alone.has(i) || alone.has(j)) {
      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'crossing' });
      continue;
    }
"""
GATEP="    if (a.pin === 'gate' || b.pin === 'gate') {\n"
KEEPS=' && !at.some(([[k, h], [k2, h2]]) => (i < k || i >= h) && (j < k2 || j >= h2))'
M={
'CTRL':(G,[]),
# LINE 1
'1a':(S,[('gates: input.commit.gates,',"gates: input.commit.gates.filter((g) => g.kind === 'main'),")]),
'1b':(S,[('gates: input.commit.gates,',"gates: [...input.commit.gates.filter((g) => g.kind !== 'main'), ...input.commit.gates.filter((g) => g.kind === 'main')],")]),
'1c':(S,[('gates: input.commit.gates,',"gates: [...input.commit.gates.filter((g) => g.kind === 'main'), ...input.commit.gates.filter((g) => g.kind !== 'main').reverse()],")]),
'1d':(C,[('const gates = (opts.gates ?? []).map((gt): Gate => {','const gates = (opts.gates ?? []).filter((gt) => gateNode.has(gt.id)).map((gt): Gate => {')]),
'1e':(C,[('    if (v === undefined) return gt;','    if (v === undefined) return { ...gt, way: wayIds[0] };')]),
# LINE 2
'2a':(G,[(CUTGUARD,'')]),
'2b':(G,[(CUTGUARD,CUTGUARD.replace('some(isKept)','some((x) => x.pin !== undefined)'))]),
'2c':(G,[(CUTGUARD,CUTGUARD.replace('some(isKept)','some((x) => x.held === true)'))]),
'2d':(G,[(SECOND,'')]),
'2e':(G,[(SECOND,SECOND.replace('isKept(p)','p.pin !== undefined'))]),
'2f':(G,[(SECOND,SECOND.replace('out[at].pin === undefined && ',''))]),
'2g':(G,[(CUTGUARD,CUTGUARD.replace('if (','if (!loose && ')),('function cutLoops(points: readonly RoutePoint[])','function cutLoops(points: readonly RoutePoint[], loose = false)'),(OUT,OUT.replace('(cut ?? mapped)','(cut ?? cutLoops(mapped, true))'))]),
'2h':(G,[(OUT,OUT.replace('(cut ?? mapped)','cut'))]),
# LINE 3
'3a':(G,[(IMP,IMP.replace(', TOUCH_CM','')+'\nconst TOUCH_CM = 25;')]),
'3b':(G,[(IMP,IMP.replace(', TOUCH_CM','')+'\nconst TOUCH_CM = 27;')]),
'3c':(G,[(NEAR_S,'  if (s === null) return segmentsMeet(a, b, c, d);')]),
'3d':(G,[(NEAR_E,'(u.x - s.x) * (v.y - s.y) - (u.y - s.y) * (v.x - s.x) === 0')]),
'3e':(G,[(SEG_LINE,SEG_LINE.replace(' + TOUCH_CM',''))]),
'3f':(G,[('  const laid: number[] = [];\n','  const laid: number[] = [];\n  if (course.length > 0) return course.map((_p, i) => i);\n')]),
'3g':(G,[('      if (!pinned(i) || pinned(laid[laid.length - 1])) return;\n      laid.pop();\n','      return;\n')]),
'3h':(G,[('i === 0 || i === course.length - 1 || fixed(i)','fixed(i)')]),
'3i':(G,[('(i, j) => own(i) && own(j), (i) => isKept(now[i]),','(i, j) => own(i) && own(j), undefined,')]),
'3j':(G,[('!skip(laid[m + 1] - 1, laid[n + 1] - 1)) return [laid[m + 1] - 1, laid[n + 1] - 1]','!skip(laid[m + 1] - 1, laid[n + 1] - 1)) return [laid[m], laid[n + 1] - 1]')]),
'3k':(G,[('!skip(laid[m + 1] - 1, laid[n + 1] - 1)) return [laid[m + 1] - 1, laid[n + 1] - 1]','!skip(laid[m + 1] - 1, laid[n + 1] - 1)) return [laid[m + 1] - 1, laid[n]]')]),
'3l':(G,[(', pts'+JOINTS,', []'+JOINTS)]),
'3m':(G,[('withoutCrossings(cut, clear, r.points, moved)','withoutCrossings(cut, clear, [], moved)')]),
'3n':(S,[('  }, points);\n  if (out === null)','  });\n  if (out === null)')]),
'3o':(G,[('own(i) && own(j)','own(i) || own(j)')]),
'3p':(C,[('crossingOf(course(i)) !== null','oldCrossing(course(i)) !== null'),(HEAD_C,OLD_X+'\n'+HEAD_C)]),
'3q':(C,[('!coursesMeet(course(i), course(j), owner[i] === owner[j])','!oldMeet(course(i), course(j))'),(HEAD_C,OLD_X+'\n'+HEAD_C)]),
'3r':(C,[('if (!coursesMeet(course(i), course(j), owner[i] === owner[j])) continue;','if (coursesMeet.length > 0) continue;')]),
'3s':(C,[('boxesMeet(boxes[i], boxes[j], 2 * TOUCH_CM)','boxesMeet(boxes[i], boxes[j], 0)')]),
'3t':(G,[('const s = m === n - 1 ? b : m === 0 && n + 2 === laid.length && samePoint(a, d) ? a : null;','const s = m === n - 1 ? b : samePoint(a, c) || samePoint(a, d) ? a : samePoint(b, c) || samePoint(b, d) ? b : null;')]),
'3u':(G,[('const joint = ends.find((e) => (samePoint(a, e) || samePoint(b, e)) && (samePoint(c, e) || samePoint(d, e))) ?? null;','const joint = [a, b].find((e) => samePoint(c, e) || samePoint(d, e)) ?? null;')]),
'3v':(G,[('d2(p[m], q[n]) <= 2 * TOUCH2','d2(p[m], q[n]) <= TOUCH2')]),
'3w':(C,[('course(j), owner[i] === owner[j])','course(j), true)')]),
'3x':(C,[('course(j), owner[i] === owner[j])','course(j), wayRoute[owner[i]] === wayRoute[owner[j]])')]),
'3y':(C,[('course(j), owner[i] === owner[j])','course(j), false)')]),
'3z':(G,[(KEEPS,'')]),
'3A':(G,[('withoutCrossings(cut, clear, r.points, moved)','withoutCrossings(cut, clear, r.points)')]),
'3B':(G,[(JOINTS,')')]),
'3C':(C,[('withoutCrossings(left, clear, [], new Set(left)) ?? withoutCrossings(left, clear)','withoutCrossings(left, clear)')]),
'3D':(C,[(' ?? withoutCrossings(left, clear);',';')]),
'3E1':(G,[(JOINTS,', new Set([stretch[stretch.length - 1]]))')]),
'3E2':(G,[(JOINTS,', new Set([stretch[0]]))')]),
'3F':(G,[(JLOOP,JLOOP.replace('2 * TOUCH2','TOUCH2'))]),
'3G':(G,[(JLOOP,JLOOP.replace('(joint(laid[m]) || joint(laid[n]))','joint(laid[m])'))]),
'3H':(G,[(JLOOP,JLOOP.replace('(joint(laid[m]) || joint(laid[n]))','joint(laid[n])'))]),
# LINE 4
'M12':(C,[('const clear = (a: RoutePoint, b: RoutePoint): boolean => !avoid.some((side) => meetsOff(a.at, b.at, side, [a.at, b.at]));','const clear = (_a: RoutePoint, _b: RoutePoint): boolean => true;')]),
'M21':(C,[('spans: r.spans.map((s) => ({ at: points.indexOf(pts[s.at]), bridge: s.bridge }))','spans: r.spans')]),
'M22':(S,[('spans: spans.map((x) => ({ at: out.indexOf(points[x.at]), bridge: x.bridge }))','spans: spans.slice()')]),
'M24':(G,[(OUT,'const out = cut && withoutCrossings(cut, clear, moved.size > 0 ? r.points : [], moved);')]),
# LINE 5
'5a':(G,[(MP,"    if (alone.has(i) || alone.has(j)) continue;\n")]),
'5b':(G,[(MP,MP.replace("'crossing'","'both_pinned'"))]),
'5c':(G,[(MP,''),(GATEP,MP+GATEP)]),
}
