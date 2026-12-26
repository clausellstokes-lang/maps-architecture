#!/bin/bash
# cmp.sh <raw folder of the trial> <list> : the sheet's rows 13 and what else moved, base beside trial, on the towns both have
W=/home/user/maps-scratch/waves; T=/home/user/maps-architecture/tools/session/towns
B=$W/cmp-$(basename "$1")-base; mkdir -p "$B"
python3 - "$1" "${BASE:-$W/base-raw}" "$B" <<'P'
import sys,os
t,b,o=sys.argv[1:]
for f in os.listdir(t):
    if f.endswith('.jsonl') and os.path.exists(f'{b}/{f}') and not os.path.exists(f'{o}/{f}'): os.link(f'{b}/{f}',f'{o}/{f}')
print(len([f for f in os.listdir(o) if f.endswith('.jsonl')]),'pairs')
P
python3 $T/sheet.py "$B" "$B-out" --jobs ${J:-2} > "$B-table.md"; python3 $T/sheet.py "$1" "$1-out" --jobs ${J:-2} > "$1-table.md"
python3 $T/sheet.py --compare "$B-out" "$1-out" > "$1-compare.md"
