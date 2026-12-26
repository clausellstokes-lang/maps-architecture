#!/usr/bin/env bash
# mut.sh <mirror> <id> <src file rel. to plat> <python expr: s -> s> <test file rel. to plat> [vitest args]: one mutant in the mirror, its reds, the file put back
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; ID=$2; SRC=$3; EX=$4; T=$5; shift 5
P=/home/user/maps-architecture/plat
mkdir -p /home/user/maps-scratch/batch/mut
cp "$P/$SRC" "$M/$SRC"
cp $P/packages/layout/test/siting/*.ts $M/packages/layout/test/siting/
[ -f "$M/$T" ] && cp "$P/$T" "$M/$T"
python3 - "$M/$SRC" "$EX" <<'PY' || exit 9
import sys
f,ex=sys.argv[1:]; s=open(f).read(); t=eval(ex)
assert s!=t,'the mutant changes nothing'
open(f,'w').write(t)
PY
L=/home/user/maps-scratch/batch/mut/$ID.log
(cd $M && corepack pnpm exec vitest run --maxWorkers=1 $T "$@" > $L 2>&1)
cp "$P/$SRC" "$M/$SRC"
echo "== $ID: $(grep -E '^ *Tests ' $L)"
grep -E "^ *(FAIL|[A-Za-z]*Error:)" $L | cut -c1-330 | awk '/FAIL/{f=$0;next}{print f"\n      "$0}' | head -${LINES_MAX:-24}
