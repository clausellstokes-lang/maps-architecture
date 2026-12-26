"""sync.py <src enceinte dir> <tree plat dir>: lay an enceinte/ into a run tree, with the probe's hook (records and nudges a laying; output unchanged)"""
import sys,shutil,os
s,t=sys.argv[1:3]; d=t+'/packages/layout/src/enceinte'
for f in os.listdir(s): shutil.copy(f'{s}/{f}',f'{d}/{f}')
p=d+'/course.ts'; x=open(p).read(); a='export function layCourse(input: CourseInput): Course | { readonly why: CourseWhy } {'
assert x.count(a)==1
x=x.replace(a,'''export function layCourse(input: CourseInput): Course | { readonly why: CourseWhy } {
  const out = layCourseBare(input);
  (globalThis as any).__CHOOK?.(input, out, layCourseBare);
  return out;
}
export function layCourseBare(input: CourseInput): Course | { readonly why: CourseWhy } {''')
a='  return (p) => {\n    const x = axis(p.x, originX, cols);'
assert x.count(a)==1
x=x.replace(a,'  return Object.assign((p: XY): number => {\n    const x = axis(p.x, originX, cols);')
b='    return h / 100;\n  };\n}'
assert x.count(b)==1
x=x.replace(b,'    return h / 100;\n  }, { __t: terrain });\n}')
a="  let now: OnGround = { ground, course };\n"; assert x.count(a)==1
x=x.replace(a,"  const R7 = ground.squared.size > 0;\n"+a)
a="  const slants = longIn(now);\n"; assert x.count(a)==1
x=x.replace(a,a+"  if (R7) ((globalThis as any).__R7 ??= []).push([stays.size, slants.length, now.ground.squared.size]);\n")
open(p,'w').write(x)
