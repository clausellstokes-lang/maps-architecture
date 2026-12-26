M=/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s20/mut/plat; T=/home/user/maps-architecture/plat; O=/home/user/maps-scratch/waves/build-M0-c-01-fix-s20
F=packages/layout/src/siting/bank.ts
run() { # id old new
  cp $T/$F $M/$F
  python3 - "$M/$F" "$2" "$3" <<'P' || { echo "$1 not applied" >> $O/mut.txt; return; }
import sys
p,a,b=sys.argv[1:]; s=open(p).read()
assert s.count(a)==1, s.count(a)
open(p,'w').write(s.replace(a,b))
P
  cd $M
  corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/bank.test.ts -t 'LINE 4' > $O/mut-$1.log 2>&1; echo "$1 rc $?" >> $O/mut.txt
  grep -E '^ *(FAIL|AssertionError)|Tests ' $O/mut-$1.log | sort -u >> $O/mut.txt
  cp $T/$F $M/$F; cmp -s $T/$F $M/$F && echo "$1 restored" >> $O/mut.txt
}
run sign 'beyond(near, far, quay)).slice' 'beyond(near, far, -quay)).slice'
run ends 'beyond(near, far, quay)).slice' 'beyond(far, near, quay)).slice'
run ends-sign 'beyond(near, far, quay)).slice' 'beyond(far, near, -quay)).slice'
run L4p '(bank.shut[e] === Infinity && graph.weights[e] < Infinity && !(besideDeck(a) && besideDeck(b)) ? Infinity : quayside(e, a, b))' '(besideDeck(a) && besideDeck(b) ? quayside(e, a, b) : quayside(e, a, b))'
run x-first 'const [near, far, at] = own[a] === 1 ? [d.a, d.b, a] : [d.b, d.a, b];' 'const [near, far, at] = [d.a, d.b, a];'
touch $O/mut.done
