set -e
cd /home/user/maps-architecture
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
K=plat/docs/build/checks; F=plat/packages/kernel
python3 tools/session/land_child.py land --branch wip/child-a06s14-land --item M0-a-06 \
  --owns $F/src/tx/ $F/test/tx/ $F/src/invariants/ $F/test/invariants/ \
  --checks $K/M0-a-06-notes.md $K/M0-a-06-s14.md \
  --records M0-a-06=build/M0-a-06-fix-s14 build-M0-a-06-notes=build/M0-a-06-fix-s14=$K/M0-a-06-notes.md check-M0-a-06-s14=check/M0-a-06-close-s14=$K/M0-a-06-s14.md check-M0-a-06-notes=check/M0-a-06-close-s14=$K/M0-a-06-notes.md M0-a-14=session/a06s14-scope-1 \
  --stage-records M0-a-06,check-M0-a-06-s14,M0-a-14 --busy-file /home/user/maps-scratch/busy.txt --msg /home/user/maps-scratch/msg-m0a06s14.txt
