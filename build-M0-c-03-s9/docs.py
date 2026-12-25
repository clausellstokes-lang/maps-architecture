R='/home/user/maps-architecture/plat/'
f=R+'docs/build/choices.md'; s=open(f).read()
a="(LINE 4, and one case each under LINES 1 and 2). 25 mutants, all red, in `checks/M0-c-03-notes.md`, 'Hardening round S7', LINE 4. |"
assert s.count(a)==1
s=s.replace(a,a[:-2]+" The further round s9 (lane build/M0-c-03-fix-s9, 2026-12-25) added the tests of the closing check's rows B-s7-A (the first dry place is taken where the foot is wet) and B-s7-B (no row of `outward` for a road given up for water); no source changed and no output moved. |")
open(f,'w').write(s)
