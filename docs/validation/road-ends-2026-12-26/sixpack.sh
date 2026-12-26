#!/bin/bash
# sixpack.sh <out.png> <half m> <raw:town:x:y> … : crops side by side, three a row
T=/home/user/maps-architecture/tools/session/towns; O=$1; H=$2; shift 2; D=$(mktemp -d); i=0
for s in "$@"; do IFS=: read r t x y <<< "$s"; python3 $T/draw.py --crop /home/user/maps-scratch/waves/$r $D/$(printf %02d $i).png $t $x $y $H > /dev/null & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
python3 - "$D" "$O" <<'P'
import sys,glob
from PIL import Image
I=[Image.open(f).convert('RGB').resize((620,635)) for f in sorted(glob.glob(sys.argv[1]+'/*.png'))]
o=Image.new('RGB',(1860,635*((len(I)+2)//3)),'white')
for k,i in enumerate(I): o.paste(i,(620*(k%3),635*(k//3)))
o.save(sys.argv[2])
P
