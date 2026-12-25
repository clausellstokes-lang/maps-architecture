D=/home/user/maps-scratch/waves/check-M0-c-01
M=/home/user/maps-scratch/waves/check-M0-c-01/m1
T=/home/user/maps-architecture/plat/packages/layout/src/siting/join.ts
J=/home/user/maps-scratch/waves/check-M0-c-01/m1/packages/layout/src/siting/join.ts
cp $D/probe/join.test.with-checker-case.ts $M/packages/layout/test/siting/join-checker.test.ts
cd $M
run() { PLAT_FUZZ_SEED=1226172501 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/join-checker.test.ts > $D/probe2/cases-$1.log 2>&1; echo $? > $D/probe2/cases-$1.rc; }
run source
python3 - <<'PY'
p='/home/user/maps-scratch/waves/check-M0-c-01/m1/packages/layout/src/siting/join.ts'
s=open(p).read(); a="      for (const q of earlier) {\n        const at = q.place.get(own[i]);"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"      for (const q of [...earlier].reverse()) {\n        const at = q.place.get(own[i]);"))
PY
run L3i
cp $T $J
python3 - <<'PY'
p='/home/user/maps-scratch/waves/check-M0-c-01/m1/packages/layout/src/siting/join.ts'
s=open(p).read(); a="      if (selected[x] === 1) continue;\n"; assert s.count(a)==1
open(p,'w').write(s.replace(a,""))
PY
run L3m
cp $T $J
cmp $T $J && echo restored > $D/probe2/cases.restored
rm -f /home/user/maps-scratch/waves/check-M0-c-01/m1/packages/layout/test/siting/join-checker.test.ts
touch $D/probe2/cases.done
