# reds.py <near|six>: this round's reds against the round's base (M0-c-04 S10's tree: its own near/six runs, and the base's list)
import sys,re
D='/home/user/maps-scratch/waves/build-e04s8/'; n=sys.argv[1]
key=lambda s: re.sub(r'\s+',' ',s.replace(' > ',' ').replace('packages/','')).strip()
mine=[l[7:].strip() for l in open(D+n+'.log') if l.startswith('  red: ')]
base=set()
for f in ('/home/user/maps-scratch/waves/build-c04s10/six.log','/home/user/maps-scratch/waves/build-c04s10/near.log'):
    base|={key(l[7:]) for l in open(f) if l.startswith('  red: ')}
lst={key(' '.join(l.split(' | ')[:2])) for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j2-final.txt') if l.startswith('layout/')}
print(len(mine),'reds; in c04s10 runs or the list:',sum(key(m) in base or key(m) in lst for m in mine))
for m in mine:
    if key(m) not in base and key(m) not in lst: print('NEW',m)
print('green here, red there (same folders):',len({b for b in base if n=='six'}-{key(m) for m in mine}))
