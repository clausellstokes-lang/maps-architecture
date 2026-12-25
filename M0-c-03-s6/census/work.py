"""work.py <side> <part> <of>: derive the listed towns not yet in <side>/out-<part>.jsonl, eight per process (re-entrant)."""
import sys,json,os,subprocess,glob
from towns_list import L
side,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
upto=sys.argv[4] if len(sys.argv)>4 else 'S4'
only=sys.argv[5].split(',') if len(sys.argv)>5 else L
S='/home/user/maps-scratch/waves/M0-c-03-s6'
d=f'{S}/census/{side}'; out=f'{d}/out-{upto}-{part}.jsonl'
plat={'base':f'{S}/base/plat','new':f'{S}/tree/plat'}[side]
loader=sorted(glob.glob(plat+'/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs'))[0]
done=set()
if os.path.exists(out): done={json.loads(l)['town'] for l in open(out) if l.strip()}
todo=[t for t in only[part::of] if t not in done]
for i in range(0,len(todo),8):
    r=subprocess.run(['node','--conditions=plat-source','--import',loader,'towns.mts',out,','.join(todo[i:i+8]),upto],cwd=d)
    print(todo[i:i+8],r.returncode,flush=True)
