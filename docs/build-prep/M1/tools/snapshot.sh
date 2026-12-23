#!/usr/bin/env bash
# Commits docs/build-prep/M1 alone on wip/child-m1spec (a temporary index; HEAD, the index and the tree are untouched)
# and pushes that one branch. Prints one line. MSG overrides the subject.
set -u
cd "$(dirname "$0")/../../../.." || exit 1
BR=wip/child-m1spec; FOLDER=docs/build-prep/M1; head=$(git rev-parse HEAD)
tmp=$(mktemp); trap 'rm -f "$tmp"' EXIT
GIT_INDEX_FILE=$tmp git read-tree "$head" && GIT_INDEX_FILE=$tmp git add -A -- "$FOLDER" || exit 1
tree=$(GIT_INDEX_FILE=$tmp git write-tree)
prev=$(git rev-parse -q --verify "refs/heads/$BR" || true)
if [ -n "$prev" ] && [ "$(git rev-parse "$prev^{tree}")" = "$tree" ] && [ "$(git ls-remote origin "refs/heads/$BR" | cut -f1)" = "$prev" ]; then echo "unchanged ${prev:0:8}"; exit 0; fi
c=$(printf '%s\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FE9mEvoMtCr8jjygqZd5Fr\n' "${MSG:-M1 build spec: snapshot $(date -u +%H:%MZ)}" | git commit-tree "$tree" -p "$head") || exit 1
git update-ref "refs/heads/$BR" "$c"
git push -q --force origin "refs/heads/$BR:refs/heads/$BR" && echo "pushed ${c:0:8} ($(git diff --shortstat "$head" "$c"))" || echo "PUSH FAILED ${c:0:8}"
