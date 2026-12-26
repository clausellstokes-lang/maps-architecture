. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
python3 $S/measure.py $S/census-b $S/replay-new.jsonl > $S/measure1.txt 2>&1 || exit 1
python3 - <<'PY'
import json
S='/home/user/maps-scratch/waves/check-M0-c-02/s18/'
bad=0; n=0
for l in open(S+'replay-base.jsonl'):
    r=json.loads(l)
    for x in r['rows']:
        n+=1
        if not x['same']: bad+=1; print('BASE REPLAY DIFFERS FROM ITS DUMP', r['file'], x['k'])
print('base replay:', n, 'calls,', bad, 'differ from the dumped answer')
PY
tail -5 $S/measure1.txt
