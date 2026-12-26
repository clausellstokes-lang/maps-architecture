#!/usr/bin/env bash
# two.sh <dir> <town a> <town b>: both pictures side by side in c.png
T=/home/user/maps-scratch/waves/trial
python3 $T/draw.py $1 $2 $T/a.png $4 $5 $6 $7; python3 $T/draw.py $1 $3 $T/b.png $4 $5 $6 $7
python3 -c "
from PIL import Image
T='$T/'; a,b=Image.open(T+'a.png'),Image.open(T+'b.png'); c=Image.new('RGB',(1880,940)); c.paste(a,(0,0)); c.paste(b,(940,0)); c.save(T+'c.png')"
