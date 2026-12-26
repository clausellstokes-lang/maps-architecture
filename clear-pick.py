import glob
B='/home/user/maps-scratch/batch/'
def load(g): return sorted((l.rstrip('\n').split('\t') for f in glob.glob(B+g) for l in open(f)),key=lambda r:int(r[0]))
F=load('clear-flat*.tsv'); V=[r for r in load('clear-river*.tsv') if r[1]!='REFUSED']
print('flat',len(F),'river',len(V),V[-1][0])
print('land law off:',[r[0] for r in F+V if int(r[3])!=max(int(r[2]),int(r[4]))],' more than t1:',sum(r[2]!=r[3] for r in F),sum(r[2]!=r[3] for r in V))
bare=lambda r:int(r[15])>0
print('rounding alone lacks: flat',sum(map(bare,F)),'river',sum(map(bare,V)), 'unclear/contour in: flat',sum(r[17]=='false' or int(r[18])>0 for r in F),'river',[r[0] for r in V if r[17]=='false' or int(r[18])>0])
def f(n,R,c):
    x=[r for r in R if c(r) and r[2]==r[3]]; print(n,len(x),[(r[0],r[14],r[16],r[17],r[18],r[13]) for r in x[:8]])
only=lambda r:int(r[7])>0 and r[8]=='0' and r[9]=='true'; both=lambda r:int(r[7])>0 and int(r[8])>0 and r[9]=='false'
for k in '12':
    f('contour only '+k,F,lambda r:only(r) and r[5]==k and bare(r))
    f('both '+k,F,lambda r:both(r) and r[5]==k and bare(r))
f('cin 1 lacks 1',F,lambda r:r[7]=='1' and r[5]=='1' and bare(r))
f('two, G',F,lambda r:r[5]=='2' and 'G' in r[14] and 'G' in r[16])
f('river: wet, unclear, 1',V,lambda r:r[12]=='wet' and r[9]=='false' and r[5]=='1')
f('river: wet, lacks, bare',V,lambda r:r[12]=='wet' and int(r[5])>0 and bare(r))
f('river: wet unclear',V,lambda r:r[12]=='wet' and r[9]=='false')
f('river: 1 D bare',V,lambda r:r[5]=='1' and 'D' in r[14] and 'D' in r[16])
f('river: 1 G bare',V,lambda r:r[5]=='1' and 'G' in r[14])
f('river 1 bare',V,lambda r:r[5]=='1' and bare(r))
