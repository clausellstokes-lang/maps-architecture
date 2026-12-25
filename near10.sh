#!/usr/bin/env bash
# (child GJ) the two mutants without a result, then the four neighbour folders at 10 runs; resumable
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/build-M0-c-01-s9
while pgrep -f "python3 mutants.py|census2?.sh" >/dev/null; do sleep 10; done
[ "$1" = mut ] && ( cd $D && python3 mutants.py /home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s9/plat $D/mut A1f A1c > $D/mut2.log 2>&1 )
cd /home/user/maps-architecture
PLAT_FUZZ_RUNS=10 bash tools/session/near.sh /home/user/maps-architecture/plat $D/near10 2 packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline > $D/near10.out 2>&1
touch $D/near10.done
