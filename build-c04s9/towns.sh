#!/bin/bash
# prints the census list
g() { local f=$1 c=$2; shift 2; for s in "$@"; do echo "$f:$c:$s"; done; }
g river30 default $(seq 1 20)
g flat240 default $(seq 1 30); g flat300 default $(seq 1 20); g flat400 default $(seq 1 20)
g river240 default $(seq 1 10); g river300 default $(seq 1 10); g river400 default $(seq 1 10)
g r60s default $(seq 1 40)
echo river+g:default:16; echo r3000+g:default:1; echo hill200+d:default:3; echo r60+d:default:9
g r3000 default $(seq 1 30) 79 89 96; g r3000 coarse 14 79 89 96
g flat default $(seq 1 30); g river default $(seq 1 30) 239 303
g r60 default $(seq 1 60) 156
g r60 coarse $(seq 1 15) 88 178 188 196 197 239 242
