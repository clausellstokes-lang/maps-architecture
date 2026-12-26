# run.sh <copy> <out dir>: the towns of stdin, one JSON line each
W=/home/user/maps-scratch/waves/build-M0-c-04-fix-s23
cd "$W/$1" || exit 2
while read -r t; do f="$W/floor/$2/${t/:/-}.jsonl"; [ -s "$f" ] || (set -o noclobber; : > "$f.lock") 2>/dev/null && { [ -s "$f" ] || node_modules/.bin/tsx --conditions=plat-source "$W/probe/pieces.mts" "$f" "$t"; }; done
