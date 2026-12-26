. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
# S5 of the towns with a long crossing, base then new, one process at a time (informative: this is not the timing reference)
while read -r fam seed; do
  echo "$fam $seed" > $D/one-town.txt
  $S/ck/towns.sh cb time-b $D/one-town.txt 1
  $S/ck/towns.sh cn time-n $D/one-town.txt 1
done < $S/towns-long.txt
python3 - <<'PY'
import json,glob,os
S='/home/user/maps-scratch/waves/check-M0-c-02/s18/'
b=[];n=[]
for f in sorted(glob.glob(S+'time-b/*.jsonl')):
    t=os.path.basename(f); x=json.loads(open(f).read()); y=json.loads(open(S+'time-n/'+t).read())
    print(t, x['ms'].get('S5'), '->', y['ms'].get('S5')); b.append(x['ms']['S5']); n.append(y['ms']['S5'])
print('S5 mean of', len(b), 'towns:', round(sum(b)/len(b)), '->', round(sum(n)/len(n)), 'ms, ratio %.2f' % (sum(n)/sum(b)))
PY
