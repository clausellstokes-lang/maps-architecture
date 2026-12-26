set -e
cd /home/user/maps-architecture
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
python3 tools/session/land_child.py \
  land \
  --branch wip/child-a05s21-leg1-land \
  --item M0-a-05 \
  --owns plat/packages/kernel/src/insert/stretch.ts plat/packages/kernel/src/insert/crossings.ts plat/packages/kernel/src/insert/snapRound.ts plat/packages/kernel/src/insert/wedge.ts plat/packages/kernel/src/insert/rewalk.ts plat/packages/kernel/src/insert/insertChain.ts plat/packages/kernel/src/insert/index.ts plat/packages/kernel/test/insert/step3-5/ plat/packages/kernel/test/faces/netRecord.test.ts plat/packages/kernel/test/faces/planned.ts plat/packages/kernel/test/tx/removals.test.ts plat/packages/kernel/test/tx/shape.test.ts \
  --checks plat/docs/build/checks/M0-a-05-notes.md plat/docs/build/checks/M0-a-05-s21.md plat/docs/build/checks/M0-a-05-s16-evidence/residual-cases.tsv plat/docs/build/checks/M0-a-05-s18-evidence/residual-cases.tsv plat/docs/build/checks/M0-a-05-s18-evidence/moved-cases.tsv \
  --records M0-a-05=build/M0-a-05-fix-s21 build-M0-a-05-notes=build/M0-a-05-fix-s21=plat/docs/build/checks/M0-a-05-notes.md,plat/docs/build/checks/M0-a-05-s16-evidence/residual-cases.tsv,plat/docs/build/checks/M0-a-05-s18-evidence/residual-cases.tsv,plat/docs/build/checks/M0-a-05-s18-evidence/moved-cases.tsv check-M0-a-05-s21=check/M0-a-05-close-s21=plat/docs/build/checks/M0-a-05-s21.md check-M0-a-05-notes=check/M0-a-05-close-s21=plat/docs/build/checks/M0-a-05-notes.md M0-a-06=session/a05s21-scope-1 M0-a-07=session/a05s21-scope-1 \
  --stage-records M0-a-05,check-M0-a-05-s21,M0-a-06,M0-a-07 \
  --cite-map C-0710=C-0579,L-1240=L-1006 \
  --busy-file /home/user/maps-scratch/busy.txt \
  --msg /home/user/maps-scratch/msg-m0a05s21.txt
