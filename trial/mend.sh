#!/usr/bin/env bash
# The count of the towns LINE 1 can touch, and the made towns, with the mended join (two processes and one)
T=/home/user/maps-scratch/waves/trial
( bash $T/run.sh proto made.mts 1 6000 $T/made-mend2.jsonl > $T/made-mend2.log 2>&1; python3 $T/madecmp.py $T/made-base.jsonl $T/made-mend2.jsonl > $T/made-mend.txt 2>&1 ) &
LIST=r3000t:1-100,ep20:1-60,smallriver:1-60,rivert:20-40,river:15-25,r3000:1-6 bash $T/all.sh proto proto-mend2 2
wait
python3 - <<'P'
import json,glob
T='/home/user/maps-scratch/waves/trial/'
def load(*ds): return {x['town']:x for d in ds for x in (json.load(open(f)) for f in glob.glob(T+d+'/*.json'))}
a=load('proto-count','proto-more'); b=load('proto-mend2')
k=[t for t in b if t in a]; print('mended',len(b),'compared',len(k),'refused',[t for t in b if 'found' not in b[t]],'differ from the first form',[t for t in k if a[t].get('digest')!=b[t].get('digest')])
P
cat $T/made-mend.txt
