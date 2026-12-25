# check/M0-c-04-close-s10 — counters where each surviving mutant would act (behaviour unchanged). usage: instr.py apply|restore <mirror plat/>
import sys,shutil,subprocess
S='/home/user/maps-architecture/plat/'; M=sys.argv[2]; MR='packages/layout/src/growth/mainRoads.ts'
ED=[
("import { calmCourse, type CourseWeight } from '../siting/course.js';",
 "import { appendFileSync as zzAppend } from 'node:fs';\nconst zzLog = (...a: unknown[]): void => { if (process.env.ZZOUT !== undefined) zzAppend(process.env.ZZOUT, a.map(String).join(' ') + '\\n'); };\nimport { calmCourse, type CourseWeight } from '../siting/course.js';"),
("    const { nodes, middles } = atEdge(calmed(atEdge(course, 1), outside, -1, -1), 1);",
 "    const zzA = atEdge(course, 1);\n    const zzB = atEdge(calmed(zzA, outside, -1, -1), 1);\n    zzLog('ZZS', k, zzA.nodes.join() === zzB.nodes.join() && zzA.middles.join() === zzB.middles.join() ? 'same' : 'changed', zzA.nodes.length, zzB.nodes.length);\n    const { nodes, middles } = zzB;"),
("  if (dest === 'nowhere') return xs.length === 0;",
 "  if (dest === 'nowhere') { zzLog('ZZN', xs.length); return xs.length === 0; }"),
("  const own = [...ctx.outsideSourceOf].filter(([, i]) => main.has(ctx.cand[i].way)).sort((a, b) => a[0] - b[0]);",
 "  const own = [...ctx.outsideSourceOf].filter(([, i]) => main.has(ctx.cand[i].way)).sort((a, b) => a[0] - b[0]);\n  { const zzSide = [...ctx.outsideSourceOf].filter(([, i]) => !main.has(ctx.cand[i].way)); zzLog('ZZU', ctx.outsideSourceOf.size, zzSide.length, zzSide.filter(([, i]) => beyond.get(placeOf(ctx.cand[i].at)) !== undefined).length); }"),
]
if sys.argv[1]=='apply':
    s=open(M+MR).read()
    for a,b in ED:
        if s.count(a)!=1: sys.exit('BAD '+a[:60])
        s=s.replace(a,b)
    open(M+MR,'w').write(s)
else:
    shutil.copyfile(S+MR,M+MR)
    sys.exit(subprocess.run(['cmp','-s',S+MR,M+MR]).returncode)
