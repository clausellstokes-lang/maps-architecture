# census8b.sh: the base's whole pipeline only for the towns whose run on the tree (c/T8) has a bug or threw; none: nothing to run
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
n=$(python3 - <<'PY'
import json, glob
D='/home/user/maps-scratch/waves/check-M0-c-04/s16'
bad=[]
for p in sorted(glob.glob(D+'/c/T8/r-*.jsonl')):
    for l in open(p):
        r=json.loads(l)
        if r.get('bugs') or 'threw' in r: bad.append(r['o'])
for i in range(3): json.dump(bad[i::3], open(f'{D}/probe/j8b-{i}.json','w'))
print(len(bad))
PY
)
echo "$n towns of c/T8 with a bug"
[ "$n" = 0 ] && exit 0
bash "$D/probe/census8.sh" B8 /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/base "$D/probe/j8b"
