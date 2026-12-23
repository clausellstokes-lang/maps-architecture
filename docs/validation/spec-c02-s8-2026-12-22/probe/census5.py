import subprocess,os,sys,concurrent.futures as c
D='/home/user/maps-scratch/c5'
seeds=list(range(201,301))+list(range(1,101))+[118,151,188]
jobs=[(f,g,s) for f in('relief-60','relief-3000') for s in seeds for g in('coarse','default')]
def go(j):
    f,g,s=j
    if os.path.exists(f'{D}/{f}-{g}-{s}.json'): return
    subprocess.run(['timeout','600','node','bench/cap.mjs',f,g,str(s),'S5' if s>200 and f=='relief-60' else 'S3',D],cwd='/home/user/maps-scratch/cens/plat',stdout=open(f'{D}/{f}-{g}-{s}.log','w'),stderr=subprocess.STDOUT)
with c.ThreadPoolExecutor(int(sys.argv[1])) as e: list(e.map(go,jobs))
