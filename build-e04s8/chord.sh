D=/home/user/maps-scratch/waves/build-e04s8
echo $$ > $D/chordrun.pid
until [ -e $D/heads.done ] && [ -e $D/new.done ]; do sleep 5; done
bash $D/probe/runchord.sh $D/tree-plat $D/chord.txt $D/chord-tree 3
python3 -c "
import json,glob
D='$D/'
L=[json.load(open(f)) for f in glob.glob(D+'chord-tree/*.json')]
open(D+'chordhits.txt','w').write(''.join(r['name']+'\n' for r in L if any(c[1]!=1 for c in r.get('chords',[]))))"
bash $D/probe/runchord.sh $D/base-plat $D/chordhits.txt $D/chord-base 3
touch $D/chord.done
