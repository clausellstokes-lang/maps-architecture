#!/usr/bin/env bash
# puts back the files whose names push_runs.sh does not take (seeds, file lists, scan logs); a file that stands is kept
cd /home/user/maps-scratch/waves || exit 1
while IFS=$'\t' read -r n p; do mkdir -p "$(dirname "$p")"; [ -e "$p" ] || cp "gp-saved/names/$n" "$p"; done < gp-saved/names/map.tsv
