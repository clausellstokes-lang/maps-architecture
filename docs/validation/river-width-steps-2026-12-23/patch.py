# patch.py <in.mjs> <out.mjs>: the scratch change of the width profile alone, in the bundle (never in plat/): each half-width is
# at least the next one downstream less one eighth of the course between them. The final widths and every width at and below a step stay.
import sys
s = open(sys.argv[1]).read()
a = '  if (estuary && course.length > 1) {\n    const arcs = arcLengths(course);'
assert s.count(a) == 1
ease = '''  for (let v = out2.length - 2; v >= 0; v -= 1) {
    const d = Math.hypot(course[v + 1].x - course[v].x, course[v + 1].y - course[v].y);
    const w = Math.round(out2[v + 1] - d / 4);
    if (w > out2[v]) out2[v] = w;
  }
'''
open(sys.argv[2], 'w').write(s.replace(a, ease + a))
