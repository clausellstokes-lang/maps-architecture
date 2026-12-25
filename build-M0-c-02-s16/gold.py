import re,subprocess,json,shutil,os
T='/home/user/maps-architecture/plat/packages/layout/test/enceinte/'; B='/home/user/maps-scratch/waves/build-M0-c-02-s16/base/plat/packages/layout/test/enceinte/'
s=open(T+'repair.test.ts').read()
i=s.index("describe('the reasons of a course that is none'"); s=s[:i].rstrip()+'\n'
s=s.replace("import { layCourse, type Course, type CourseInput }","import type { Course, CourseInput }")
s=s.replace("""  /** A square of 600 m whose east side runs in a river 60 m wide for 200 m, 45 m from the town's bank at x = 300 m; the river turns off east at both ends. */
  const EDGE = [[30000, -30000], [30000, -11000], [34500, -10000], [34500, 10000], [30000, 11000], [30000, 30000], [-30000, 30000], [-30000, -30000]].map(([x, y]) => P(x, y));
  const RIVER = [[30100, -30000], [36100, -30000], [36100, 30000], [30100, 30000]].map(([x, y]) => P(x, y));""","""  /** A square of 600 m beside a river 60 m wide, its bank at x = 300 m; for 200 m the edge runs in the river, 45 m from that bank. */
  const EDGE = [[29900, -30000], [29900, -11000], [34500, -10000], [34500, 10000], [29900, 11000], [29900, 30000], [-30000, 30000], [-30000, -30000]].map(([x, y]) => P(x, y));
  const RIVER = [[30000, -60000], [36000, -60000], [36000, 60000], [30000, 60000]].map(([x, y]) => P(x, y));""")
s=s.replace("expect(p.x).toBe(30100)","expect(p.x).toBe(30000)")
s=s.replace("    // On the bank, 44 m from the edge.\n","    // On the bank, 45 m from the edge.\n")
same=['flat-1-wall1','relief-3000-7-wall1','relief-3000-8-wall1','relief-60-1-wall2','relief-60-5-wall2','relief-60-42-wall2','relief-60-156-wall2','relief-60-coarse-197-wall1','river-9-wall2']
s=s.replace('@SAME@','\n'.join(f"    ['{n}', '@{n}@']," for n in same))
open(T+'repair.test.ts','w').write(s)
