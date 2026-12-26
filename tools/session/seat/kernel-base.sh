#!/bin/bash
# kernel-base.sh <worktree with EV's build laid by landform2>: takes the checker's draft out, gives the rows numbers of the base's block, re-lands the records, verify + scan + build + lint
set -u; W="$1"; export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/kernel-base; mkdir -p $O
B=822cfd930b88888a4db9ad3b17262544b6e77af5; D=$W/plat/docs/build/checks/M0-a-05-s18.md; [ -f "$D" ] && rm "$D"
python3 - "$W" <<'P'
import sys
p=sys.argv[1]+'/docs/lane-events.log'; L=open(p,encoding='utf-8').read().split('\n'); K=[l for l in L if 'M0-a-05-close-s18' not in l]; print('log lines out',len(L)-len(K)); open(p,'w',encoding='utf-8').write('\n'.join(K))
P
python3 /home/user/maps-scratch/renum.py "$W" wip/child-a05s18 $B L-0903=L-1240,C-0530=C-0710 | tail -3
cd "$W/plat" || exit 1
corepack pnpm install --offline --frozen-lockfile > $O/install.log 2>&1; echo "install $?"
corepack pnpm landed -- M0-a-05 --lane build/M0-a-05-fix-s18 --wave flow-7 2>&1 | tail -1 | cut -c1-160
E=docs/build/checks; corepack pnpm landed -- build-M0-a-05-notes --lane build/M0-a-05-fix-s18 --wave flow-7 --owns plat/$E/M0-a-05-notes.md --owns plat/$E/M0-a-05-s16-evidence/residual-cases.tsv --owns plat/$E/M0-a-05-s18-evidence/residual-cases.tsv --owns plat/$E/M0-a-05-s18-evidence/moved-cases.tsv 2>&1 | tail -1 | cut -c1-160
corepack pnpm landed -- check-M0-a-05-notes --lane check/M0-a-05-close-s16 --wave flow-7 --owns plat/$E/M0-a-05-notes.md 2>&1 | tail -1 | cut -c1-160
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
wait
grep -h "FAIL\|: ok\|unreviewed" $O/verify.log $O/scan.log | cut -c1-240 | tail -20; echo "verify $(cat $O/verify.rc) scan $(cat $O/scan.rc)"
corepack pnpm build > $O/build.log 2>&1; echo "build $?"; corepack pnpm lint > $O/lint.log 2>&1; echo "lint $?"
