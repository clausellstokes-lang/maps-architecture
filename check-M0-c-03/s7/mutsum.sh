#!/usr/bin/env bash
D=/home/user/maps-scratch/waves/check-M0-c-03/s7
for rc in "$D"/mut/*.rc; do
  id=$(basename "$rc" .rc); log="$D/mut/$id.log"
  fail=$(grep -m1 -E '^ *(FAIL|×) ' "$log" | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-230)
  bad=$(grep -c -E 'Transform failed|SyntaxError|ReferenceError|is not defined|Cannot find|NOT APPLIED' "$log")
  ass=$(grep -m1 -E 'AssertionError|Error:' "$log" | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-160)
  echo "$id rc=$(cat "$rc") bad=$bad | $(tail -1 "$log" | cut -c1-110) | $fail | $ass"
done
