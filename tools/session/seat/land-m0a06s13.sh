set -e
cd /home/user/maps-architecture
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
N6=plat/docs/build/checks/M0-a-06-notes.md; N13=plat/docs/build/checks/M0-a-13-notes.md
python3 tools/session/land_child.py land --branch wip/child-a07s5-land --item M0-a-06 \
  --owns plat/packages/kernel/src/tx/ plat/packages/kernel/test/tx/ plat/packages/kernel/src/warp/ plat/packages/kernel/test/warp/ \
  --checks $N6 plat/docs/build/checks/M0-a-06-s13.md $N13 plat/docs/build/checks/M0-a-13-s4.md \
  --records M0-a-06=build/M0-a-06-fix-s13 build-M0-a-06-notes=build/M0-a-06-fix-s13=$N6 check-M0-a-06-s13=check/M0-a-06-close-s13=plat/docs/build/checks/M0-a-06-s13.md check-M0-a-06-notes=check/M0-a-06-close-s13=$N6 \
            M0-a-13=build/M0-a-13-fix-s4 build-M0-a-13-notes=build/M0-a-13-fix-s4=$N13 check-M0-a-13-s4=check/M0-a-13-close-s4=plat/docs/build/checks/M0-a-13-s4.md check-M0-a-13-notes=check/M0-a-13-close-s4=$N13 \
  --stage-records M0-a-06,check-M0-a-06-s13,M0-a-13,check-M0-a-13-s4 --cite-map C-0710=C-0579,L-1240=L-1006 --busy-file /home/user/maps-scratch/busy.txt --msg /home/user/maps-scratch/msg-m0a06s13.txt
