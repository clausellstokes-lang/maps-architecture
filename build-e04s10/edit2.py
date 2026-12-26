import re,textwrap
F='/home/user/maps-architecture/plat/packages/layout/src/districts/grow.ts'
t=open(F).read()
t=t.replace("""plain(d) && d.areaCm2 < floor && d.areaCm2 < (opts.pastBoundCm2 ?? 0);""","""plain(d) && d.areaCm2 < (opts.pastBoundCm2 ?? 0);""")
t=t.replace("""const unionCm2 = (d: Grown, m: Meeting)""","""const together = (d: Grown, m: Meeting)""").replace("unionCm2(d, ","together(d, ")
a=t.index("//   * with `apart` given"); b=t.index("//   * F-WORK (C-0085)")
p=' '.join(l[2:].strip() for l in t[a:b].strip().split('\n'))
w=textwrap.wrap(p,width=118,initial_indent='//   ',subsequent_indent='//     ',break_long_words=False,break_on_hyphens=False)
t=t[:a]+'\n'.join(w)+'\n'+t[b:]
open(F,'w').write(t)
F='/home/user/maps-architecture/plat/packages/layout/src/districts/table.ts'
t=open(F).read()
a=t.index("// two penalties); the edge"); b=t.index("import { parseTable")
p=' '.join(l[2:].strip() for l in t[a:b].strip().split('\n'))
t=t[:a]+'\n'.join(textwrap.wrap(p,width=118,initial_indent='// ',subsequent_indent='// ',break_long_words=False,break_on_hyphens=False))+'\n'+t[b:]
open(F,'w').write(t)
