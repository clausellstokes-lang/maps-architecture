export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s13
cd $D/m4
for j in flat:1 flat:2 flat:3 flat:4 flat:5 flat:6 river:1 river:2 river:3 river:4 river:5 river:6 relief-60:2 relief-60:3 relief-60:4 relief-60:5 relief-60:6 relief-60:7 relief-60:8 relief-60:9 relief-60c:18 relief-60c:39 relief-60c:89 relief-60c:100 relief-3000:1 relief-3000:3 relief-3000:7 relief-3000:16 relief-3000:26 relief-3000:98 relief-3000c:49 relief-3000c:100 fusion:3; do
  k=${j%%:*}; s=${j##*:}
  [ -f $D/edges/dist-$k-$s.rc ] && continue
  node --conditions=plat-source --import tsx bench/test/zz/edges2.mts $k $s $D/edges/dist-$k-$s.jsonl > $D/edges/dist-$k-$s.log 2>&1; echo $? > $D/edges/dist-$k-$s.rc
done
touch $D/edges/dist.done
