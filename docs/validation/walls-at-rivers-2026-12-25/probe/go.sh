#!/bin/bash
# go.sh <list file> [workers]: lines of: name kind seed T
grep -v '^$' "$1" | tr '\n' '\0' | xargs -0 -P "${2:-3}" -I{} bash -c 'read -r a b c d <<< "$1"; /home/user/maps-scratch/one.sh "$a" "$b" "$c" "$d"' _ {}
