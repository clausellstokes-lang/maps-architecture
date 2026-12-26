exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
T='packages/testkit/test/'
sub(T+'ladders/table.test.ts',[("  ['F-CUT', 'S8', 'd'],\n","  ['F-CUT', 'S8', 'd'],\n  ['F-CUT', 'S8', 'commit'],\n"),
("/** C-0085's list: every stage rung M0 builds, as","/** C-0085's list, with F-CUT's commit rung (M0-b-03 S13; Q257): every stage rung M0 builds, as")])
t=open(R+T+'ladders/coverage.test.ts').read()
print(t.count('28'),t.count('27'))
import re
for m in re.finditer(r'.*\b2[78]\b.*',t): print(m[0][:200])
