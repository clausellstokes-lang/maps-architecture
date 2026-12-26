import json,glob,os,sys
A,B=sys.argv[1:3]; same=0; r=lambda f:json.loads(open(f).readlines()[-1])
def key(t): return json.dumps([t.get('walls'),t.get('ways'),[s.get('outline') for s in t.get('stages') or []]])
for f in sorted(glob.glob(A+'/*.jsonl')):
    g=B+'/'+os.path.basename(f)
    if not os.path.exists(g) or not os.path.getsize(g): continue
    a,b=r(f),r(g); n=os.path.basename(f)[:-6]
    if not a.get('stages') or not b.get('stages'): print(n,'NO MAP',bool(a.get('stages')),bool(b.get('stages')),str(a.get('thrown'))[:100],str(b.get('thrown'))[:150]); continue
    big=lambda t:[(q['ha'],q['sel'],q['road']) for q in (t.get('encl') or {}).get('enOut',[]) if q['ha']>=.5]
    p=lambda t:(t.get('pieces') or {})
    sh=lambda t:[(('S' if s['shared']['stretches'] else 'N:'+str(s['shared']['why'])[:60]), round(s['shared']['land']['heldCm2']/s['shared']['land']['askedCm2'],3)) for s in t['stages'] if s.get('shared') and s.get('course')]
    if key(a)==key(b): same+=1; k='SAME'
    else: k='MOVED'
    j=b.get('j'); 
    if k=='SAME' and not big(a) and not (a.get('encl') or {}).get('pocket'): continue
    print(n,k,'base',big(a),sh(a),'| trial',[(h,s) for h,s,_ in big(b)],sh(b),'J5',j[3],'J3',j[2],'pockets',[(q['ha'],q['road']) for q in (a.get('encl') or {}).get('pocket',[])],'->',[(q['ha'],q['road']) for q in (b.get('encl') or {}).get('pocket',[])],'land-ask %.2f %.2f'%tuple(p(t).get('land',0)+p(t).get('loose',0)-p(t).get('ask',0) for t in (a,b)),'fail',a.get('failures'),b.get('failures'),'S5',a['ms'].get('S5'),b['ms'].get('S5'))
print('same',same)
