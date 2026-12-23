cd /home/user/maps-scratch; D=/home/user/maps-architecture/docs/validation/spec-river-towns-2026-12-23/K
python3 fr/kpic.py $D/outside-the-walls.png out/HN.jsonl out/K1.jsonl "flat:5:Town A, flat land:The same narrow strip outside at every|point of the wall, 12 in 100 of the town.:One wall. A large suburb at one gate, two|smaller ones, five gates bare. 24 in 100." "flat:3:Town B, flat land:Again a strip all round, no wider at|the gates.:Two walls. Houses at seven of the eight|gates, one gate bare. 14 in 100." "river:9:Town C, by a river:A strip all round, and some houses along|the water.:Two walls. A long suburb along one road,|small ones at others. 10 in 100." "relief-60:7:Town D, gentle hills:A strip all round.:Two walls, the outer one new and wide,|so little stands outside. 7 in 100."
python3 -c "
from PIL import Image
im=Image.open('$D/outside-the-walls.png'); im.quantize(128).save('$D/outside-the-walls.png'); im.resize((im.width//2,im.height//2)).save('/tmp/k2.png')"
