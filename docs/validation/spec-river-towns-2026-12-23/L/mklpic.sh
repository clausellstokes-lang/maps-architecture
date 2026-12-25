cd /home/user/maps-scratch; D=/home/user/maps-architecture/docs/validation/spec-river-towns-2026-12-23/L
python3 fr/lpic.py $D/lots-along-the-wall.png out/L0.jsonl out/L3.jsonl "flat:5:Town A, flat land:Houses only along the roads.:Three rows of plots along the wall, 380 m,|85 m and 64 m long. Long stretches stay bare." "flat:3:Town B, flat land:Houses only along the roads.:One row of plots, 250 m long, between two|gates in the north." "river:9:Town C, by a river:Houses only along the roads.:Three rows, 330 m, 230 m and 65 m long,|in the west, the south-east and the east." "relief-60:7:Town D, gentle hills:Houses only along the roads.:Two rows, 290 m and 110 m long, both near|the gate in the north-east."
python3 -c "
from PIL import Image
im=Image.open('$D/lots-along-the-wall.png'); im.quantize(128).save('$D/lots-along-the-wall.png'); im.crop((0,1540,5400,3048)).resize((2700,754)).save('/tmp/m/l2.png')"
