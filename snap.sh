#!/usr/bin/env bash
# every 15 minutes: plat/ and docs/ as WIP on wip/child-named-towns-2 (a normal push)
R=/home/user/maps-architecture
while :; do
  sleep 900
  git -C $R add plat docs
  git -C $R diff --cached --quiet || git -C $R commit -q -m "WIP named towns, batch 2 ($(date -u +%FT%H:%MZ), unchecked)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FE9mEweb4Q7ZpeAJxKDm2t"
  git -C $R push -q origin wip/child-named-towns-2 && echo "$(date -u +%H:%MZ) $(git -C $R rev-parse --short HEAD)"
done
