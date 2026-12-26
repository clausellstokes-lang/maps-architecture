#!/usr/bin/env bash
# n102-verify.sh <mirror>: the two tests of N-102 as they are written into the notes (n102-final.ts), laid into the mirror's
# later-bank.test.ts: green on the tree's sources, red under L3t, L3f, L3p; then the brief's own LINE 3 mutant 'the quay's edges shut'
# in the form of its effect (T at Infinity off the plaza's bank) against the round's pin. The mirror is the tree's again afterwards.
D=/home/user/maps-scratch/waves/check-M0-c-04
T=/home/user/maps-architecture/plat
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=/home/user/maps-scratch/waves/check-M0-c-04/$1/plat
F=packages/layout/test/growth/s5ab/later-bank.test.ts
S=packages/layout/src/growth/mainRoads.ts
python3 - "$M/$F" <<'PY'
import sys
p=sys.argv[1]; s=open(p).read()
k="  it(\"S5d's top-up grows on the stage's own lattice: no quay by it either\", () => {\n"
assert s.count(k)==1
open(p,'w').write(s.replace(k,open('/home/user/maps-scratch/waves/check-M0-c-04/w2/n102-final.ts').read()+k))
PY
cd "$M" || exit 2
for id in clean L3t L3f L3p; do
  cp "$T/$S" "$M/$S"
  if [ "$id" != clean ]; then python3 "$D/mut.py" "$id" "$M" > /dev/null || echo "apply failed $id"; fi
  timeout 200 corepack pnpm exec vitest run --maxWorkers=1 "$F" -t 'a river of 25 m|each kind for itself' > "/home/user/maps-scratch/waves/check-M0-c-04/w2/n102f-$id.log" 2>&1; echo $? > "/home/user/maps-scratch/waves/check-M0-c-04/w2/n102f-$id.rc"
done
cp "$T/$S" "$M/$S"; cp "$T/$F" "$M/$F"
# the quay's edges shut, by its effect
python3 - "$M/$S" <<'PY'
import sys
p=sys.argv[1]; s=open(p).read()
old="const field = lattice === null ? state.field : { ...state.field, lattice };"
assert s.count(old)==1
open(p,'w').write(s.replace(old,"const field = lattice === null ? state.field : { ...state.field, lattice, T: state.field.T.map((t, i) => (bank?.own[i] === 1 ? t : Infinity)) };"))
PY
timeout 200 corepack pnpm exec vitest run --maxWorkers=1 "$F" -t 'the quay is no land of the last stage' > "/home/user/maps-scratch/waves/check-M0-c-04/w2/L3shut.log" 2>&1; echo $? > "/home/user/maps-scratch/waves/check-M0-c-04/w2/L3shut.rc"
cp "$T/$S" "$M/$S"; cp "$T/$F" "$M/$F"
touch "/home/user/maps-scratch/waves/check-M0-c-04/w2/n102-verify.done"
