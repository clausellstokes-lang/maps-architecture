# the job lists of the final chain: near (a job a file, full strength), related at 1000 (own and loaned folders), the others at 10
import subprocess,os,json,glob
P='/home/user/maps-architecture/plat/'; D='/home/user/maps-scratch/waves/build-M0-b-03-s13/final/'
near=['packages/layout/test/infill/plan','packages/layout/test/infill/fabric','packages/layout/test/infill/planner','packages/layout/test/fields','packages/layout/test/pipeline/base','packages/testkit/test/layout/infill-fabric','packages/testkit/test/ladders','packages/model/test/schema','packages/model/test/digest','bench/test/plan-first','bench/test/bentcut','bench/test/fusion']
one=['packages/kernel/test/num/api-surface.test.ts','packages/testkit/test/edge/repins.test.ts']
fs=[]
for d in near:
    for r,_,q in os.walk(P+d):
        fs+=[os.path.relpath(os.path.join(r,x),P) for x in q if x.endswith('.test.ts')]
fs=sorted(set(fs+one))
def weight(f): return (0 if '/town-' in f or '/written-' in f else 1 if 'plan-first' in f else 2 if 'infill-fabric' in f or 'fusion' in f else 3, f)
fs.sort(key=weight)
os.makedirs(D+'near',exist_ok=True)
open(D+'near/jobs.tsv','w').write(''.join(f"{f.replace('/','_')[:-8]}\t{f}\t\n" for f in fs))
open(D+'near.paths','w').write(' '.join(near+one))
json.dump(fs,open(D+'near.json','w'))
print(len(fs))
