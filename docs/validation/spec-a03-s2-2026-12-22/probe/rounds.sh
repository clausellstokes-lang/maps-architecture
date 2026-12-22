F="base A B C D ABC ABCD ABCe25 ABCe12"; R="ABCe12 ABCe25 ABCD ABC D C B A base"
for i in 1 2 3 4 5; do [ $((i%2)) = 1 ] && L=$F || L=$R; bash /home/user/maps-scratch/probe/time.sh fusion 1 $i $L; done; python3 /home/user/maps-scratch/probe/tab.py
