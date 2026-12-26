import re
t=open('/home/user/maps-architecture/docs/validation/s8-switch-2026-12-25/working-form.diff').read()
parts=re.split(r'(?m)^(?=diff --git )',t)
out=[p for p in parts if p and 'packages/tables/' not in p.split('\n',1)[0]]
open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/src.diff','w').write(''.join(out))
print(len(parts),len(out))
