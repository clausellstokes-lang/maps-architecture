#!/bin/bash
# j3-rec.sh "<record>=<lane>[=own,own]" ... : records of the integration tree landed again, then landed:verify, scan, lint and build side by side
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/joincheck${JT:-}; mkdir -p $O; cd ${JW:-/home/user/wt-join}/plat || exit 1
for r in "$@"; do IFS='=' read -r i l o <<< "$r"; a=(); IFS=',' read -ra ow <<< "$o"; for x in "${ow[@]}"; do [ -n "$x" ] && a+=(--owns "$x"); done; corepack pnpm landed -- "$i" --lane "$l" --wave flow-7 "${a[@]}" > "$O/landed-$i.log" 2>&1; echo "$i $? $(tail -1 "$O/landed-$i.log" | cut -c1-120)"; done
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo "verify $? $(grep "FAIL\|: ok" $O/verify.log | tail -4 | cut -c1-260)") &
(corepack pnpm scan > $O/scan.log 2>&1; echo "scan $? $(grep unreviewed $O/scan.log | head -4 | cut -c1-160)") &
(corepack pnpm build > $O/build.log 2>&1; echo "build $? $(grep -i "error" $O/build.log | head -3 | cut -c1-200)") &
wait
corepack pnpm lint > $O/lint.log 2>&1; echo "lint $? $(grep -i " error \|FAIL" $O/lint.log | head -3 | cut -c1-200)"
