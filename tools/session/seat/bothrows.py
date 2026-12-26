"""bothrows.py <file> …: conflicts of a table or of notes: both sides stay, the tree's first"""
import sys
for p in sys.argv[1:]:
    L=open(p,encoding='utf-8').read().split('\n'); out=[l for l in L if not (l.startswith('<<<<<<< ') or l=='=======' or l.startswith('>>>>>>> '))]
    open(p,'w',encoding='utf-8').write('\n'.join(out)); print(p.split('/')[-1],len(L)-len(out),'marker lines out')
