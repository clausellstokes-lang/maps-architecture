cd /home/user/maps-scratch/waves/M0-c-03-s6/census
until [ -e new/done ] && [ -e base/done ]; do sleep 5; done
L=r3000t:6,r3000t:41,r3000t:91,river900:2,river900:5,river900:17,river900:22,smallriver:6,smallriver:9,smallriver:22,smallriver:23,smallriver:27,smallriver:45,smallriver:46,smallriver:47,smallriver:49,smallriver:53,river:303,river:307,flat900:1,north900:1,r60t:2
( python3 work.py base 0 1 S5 $L > base/log-s5 2>&1 ) &
( python3 work.py new 0 1 S5 $L > new/log-s5 2>&1 ) &
wait
touch s5.done
