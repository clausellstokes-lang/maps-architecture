"""LINE 3's list (round S18): one line per counted refusal left on the tree: census/tree/*.cert.jsonl of the 32 seeds and both projects, then
the router set's refused inputs (../dev/all.jsonl, keys 'set/...'). Marks: the spec's form (1') and (ii*) rows, by its census-final.tsv."""
import os,glob,sys,csv,collections
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/'; V='/home/user/maps-architecture/docs/validation/spec-a05-residual-2026-12-22/measured/'
S="5101 -5203 5309 -5407 5501 -5623 5701 -5801 5903 -6007 6101 -6203 6301 -6421 6521 -6607 6703 -6803 6907 -7001 7103 -7207 7307 -7411 7507 -7603 7703 -7817 7901 -8009 8101 20261013".split()
fv={r['seed/property/case/way']:r for r in csv.DictReader(open(V+'census-final.tsv'),delimiter='\t')}
out=[]; seen=set(); c=collections.Counter()
for p in('kernel','kernel-tiny'):
    for s in S:
        f=f'{W}census/tree/{s}.{p}.cert.jsonl'
        if not os.path.exists(f): continue
        for l in open(f):
            sd,pr,case,way,cl,code,det,cert=l.rstrip('\n').split('\t')
            k=f'{sd}/{pr}/{case}/{way}'; v=fv.get(k); mark='-'
            if v:
                seen.add(k)
                if 'form (1' in v['final verdict']: mark='form (1′)'
                elif v['final verdict']=='YES*': mark='(ii*)'
                elif v['final verdict']=='YES': mark='SPEC-YES'
            else: mark='later chain of a rescued sequence'
            if mark in('form (1′)','(ii*)') and cert!='open': mark+=' CUT'
            out.append((p,sd,pr,case,way,cl,code,'certified' if cert!='open' else 'open',mark,cert if cert!='open' else '-',det)); c[(p,out[-1][7],mark)]+=1; c[(p,pr,cl,out[-1][7])]+=0
import json
J={}
for l in open(W+'dev/all.jsonl'):
    j=json.loads(l)
    if j['key'].count('/')<3 and j['counted']: J[j['key']]=j
import re
for l in open(W+'dev/c3.jsonl'):
    j=json.loads(l)
    if j['key'] in J:
        cut=j['cut']; d=J[j['key']]; seg=cut and cut['segment']
        t=f"certified: ({seg[0][0]}, {seg[0][1]}) → ({seg[1][0]}, {seg[1][1]}) cut by {'; '.join(cut['walls'])}" if cut else '-'
        out.append(('kernel','-','router set',j['key'],'arr',re.search(r'class (\w) ',d['detail'])[1],d['code'],'certified' if cut else 'open','-',t,d['detail'])); c[('set',out[-1][7])]+=1
print(len(out)); [print(k,v) for k,v in sorted(c.items()) if v]
cc=collections.Counter((o[0],o[2],o[5],o[7]) for o in out); [print(k,v) for k,v in sorted(cc.items())]
if len(sys.argv)>1:
    with open(sys.argv[1],'w') as f:
        f.write('\t'.join('project seed property case way class code certificate mark walls detail'.split())+'\n')
        for o in out: f.write('\t'.join(o)+'\n')
