set -e
cd /home/user/maps-architecture
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
K=plat/docs/build/checks; F=plat/packages/layout
python3 tools/session/land_child.py land --branch wip/child-c03s6-land --item M0-c-03 \
  --owns $F/src/backbone/ $F/test/backbone/ $F/test/enceinte/bend.test.ts \
  --checks $K/M0-c-03-notes.md $K/M0-c-03-s6.md \
  --records M0-c-03=build/M0-c-03-fix-s6 build-M0-c-03-notes=build/M0-c-03-fix-s6=$K/M0-c-03-notes.md check-M0-c-03-s6=check/M0-c-03-close-s6=$K/M0-c-03-s6.md check-M0-c-03-notes=check/M0-c-03-close-s6=$K/M0-c-03-notes.md M0-c-02=session/c03s6-scope-1 \
  --stage-records M0-c-03,check-M0-c-03-s6,M0-c-02 --busy-file /home/user/maps-scratch/busy.txt --msg /home/user/maps-scratch/msg-m0c03s6.txt
