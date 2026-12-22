# chordtab.py : today against today with one corridor a road, over the sets now-* and one-*: chords (the straight fallback of capFor), excess, and towns that move with and without a chord today
import json,os,re
F='/home/user/maps-scratch/fa/'
def rows(f):
    d={}; ch=[]
    for l in open(f):
        if l.startswith('CHORD'): ch.append(int(l.split()[1]))
        elif l.startswith('{"town'):
            r=json.loads(l); r['ch']=ch; d[r['town']]=r; ch=[]
    return d
A={};B={};D={}
for s in 'hills','mixed','flat':
    if not os.path.exists(F+f'logs/one-{s}-0.txt'): print('not ready',s); continue
    a=rows(F+f'logs/now-{s}-0.txt'); b=rows(F+f'logs/one-{s}-0.txt'); A.update(a); B.update(b)
    for t in a: D[t]=s
P=[t for t in A if t in B and 'offWidth' in A[t] and 'offWidth' in B[t]]
def geo(which,t):
    return json.load(open(F+f'dump/{which}-{D[t]}-0/'+t.replace(':','-')+'.json'))
moved=[]
for t in P:
    a,b=geo('now',t),geo('one',t)
    if a['encs']!=b['encs']: moved.append(t)
long=[t for t in P if any(c>3000 for c in A[t]['ch'])]; anyc=[t for t in P if A[t]['ch']]
print(len(P),'towns; fallback used today in',len(anyc),'; longer than 30 m in',len(long),'; after: used in',sum(1 for t in P if B[t]['ch']),'longer than 30 m in',sum(1 for t in P if any(c>3000 for c in B[t]['ch'])))
print('towns whose wall or setback line moves:',len(moved),'; of them without a fallback today:',[t for t in moved if not A[t]['ch']])
print('failed checks after:',[t for t in P if B[t]['bad']],'refused after, not before:',[t for t in A if 'offWidth' in A[t] and 'offWidth' not in B.get(t,{})])
print('| town | chords today (m) | farthest setback point beyond its width: before, after (m) | after: chords (m) |')
for t in sorted(anyc,key=lambda t:-max(A[t]['ch']))[:60]: print('|',t,'|',', '.join('%.0f'%(c/100) for c in sorted(A[t]['ch'],reverse=True)),'| %.1f, %.1f |'%(A[t]['offWidth'][4]/100,B[t]['offWidth'][4]/100),', '.join('%.0f'%(c/100) for c in B[t]['ch']),'|')
c=[l.split() for s in('hills','mixed','flat') if os.path.exists(F+f'logs/one-{s}-0.txt') for l in open(F+f'logs/one-{s}-0.txt') if l.startswith('COVER')]
if c: print('window outside its whole route:',len(c),'corridors; largest area %.2f m2, farthest %.1f cm'%(max(float(x[4]) for x in c),max(float(x[7]) for x in c)))
