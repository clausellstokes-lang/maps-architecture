cd /home/user/maps-scratch/l5; S=/tmp/claude-0/s/085763042791/scratchpad; B=../wt8/plat/packages/layout/src/enceinte/course.ts; cp ../wt7/plat/packages/layout/src/enceinte/course.ts $S/new2.ts; F=/home/user/maps-architecture/docs/validation/spec-c02-s9-2026-12-22/line5/fixtures
mk(){ python3 - "$2" "$3" <<'P'
import sys
s=open('/tmp/claude-0/s/085763042791/scratchpad/new2.ts').read(); a,b=sys.argv[1:3]; assert s.count(a)==1,(s.count(a),a); open('/home/user/maps-scratch/wt8/plat/packages/layout/src/enceinte/course.ts','w').write(s.replace(a,b))
P
node build.mjs ../wt8/plat fx.ts mv-$1.mjs; }
mk base "if (!('line' in c) && c.why.startsWith('wet side'))" "if (!('line' in c) && c.why.startsWith('wet side') )"
mk triple "c += lie(x[q]) + high(q) + bend(q); return c; };" "c += smooth(q); return c; };"
mk freeslide "j < jb - 1e-6 && lawful(u + du, v + dv)" "j < jb - 1e-6"
mk norelay "if (!('line' in c) && c.why.startsWith('wet side'))" "if (false as boolean && 'why' in c)"
cp $S/new2.ts $B; FX=$(ls $F/edge-*.json | sed 's/$/#1/')
go(){ X="$3" node $2 $FX 2>&1 | python3 -c "
import sys,re
o=[]
for l in sys.stdin:
    if ' ms' not in l: continue
    k=l.split()[0].replace('edge-','').replace('.json',''); h=re.search(r'held (\[.*?\]) cross',l); m=[float(x.split('/')[1][:-1]) for x in l.split('ms |')[-1].split() if '/' in x]
    if not h: o.append(k+': WHY '+l[len(k)+7:len(k)+45].strip())
    elif m and max(m)>.3 or h.group(1)!='[]': o.append(k+': %.2f m '%max(m)+(h.group(1)[:70] if h.group(1)!='[]' else ''))
print('$1 |',' | '.join(o))"; }
go base mv-base.mjs '{}'; go newton mv-base.mjs '{"newton":false}'; go triple mv-triple.mjs '{}'; go freeslide mv-freeslide.mjs '{}'; go norelay mv-norelay.mjs '{}'; go nodry mv-base.mjs '{"dry":false}'; go nogap mv-base.mjs '{"gap":0}'; go far mv-base.mjs '{"mid":false}'; go arm70 mv-base.mjs '{"garm":7000}'; go nocentre mv-base.mjs '{"next":false}'; go m80 mv-base.mjs '{"gfar":2,"far":2}'; go onepass mv-base.mjs '{"passes":1}'
