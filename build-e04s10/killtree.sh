# killtree.sh <pid>...: parents first
kt() { local c kids; kids=$(pgrep -P "$1"); kill -9 "$1" 2>/dev/null; for c in $kids; do kt "$c"; done; }
for p in "$@"; do kt "$p"; done
