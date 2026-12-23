#!/usr/bin/env python3
"""whatif: apply edits to a copy of the index + work, recompute waves, run the validator's check, show moves.
use as module: from whatif import *; W=World(); W.edge('M1-a','M1-b'); W.report()"""
import sys; sys.dont_write_bytecode=True
import json,sys,copy,glob,importlib.util,os
F='/home/user/maps-architecture/docs/build-prep/M1'
sp=importlib.util.spec_from_file_location('validate',F+'/tools/validate.py'); V=importlib.util.module_from_spec(sp); sp.loader.exec_module(V)
R='/home/user/maps-architecture'
class World:
    def __init__(s):
        s.ix=json.load(open(F+'/M1-index.json')); s.work=[x for p in sorted(glob.glob(F+'/work/*.json')) for x in json.load(open(p))['items']]
        s.m0={i['id'] for i in json.load(open(R+'/plat/docs/build/M0-work.json'))['items']}
        s.exports=json.load(open(F+'/exports.json')); s.base=copy.deepcopy(s.ix)
    def it(s,a): 
        a=a if a.startswith('M1-') else 'M1-'+a
        return next(i for i in s.ix['items'] if i['id']==a)
    def wk(s,a):
        a=a if a.startswith('M1-') else 'M1-'+a
        return next(i for i in s.work if i['id']==a)
    def sync(s):
        for i in s.ix['items']:
            for x in s.work:
                if x['id']==i['id']:
                    for f in ('owns','restates','takesOver','dependsOn','waitsFor'):
                        if f in x: x[f]=i.get(f,[])
    def edge(s,a,*bs):
        i=s.it(a)
        for b in bs:
            b=b if b.startswith('M1-') else 'M1-'+b
            if b not in i['dependsOn']: i['dependsOn'].append(b)
    def unedge(s,a,*bs):
        i=s.it(a)
        for b in bs:
            b=b if b.startswith('M1-') else 'M1-'+b
            assert b in i['dependsOn'],(a,b)
            i['dependsOn'].remove(b)
    def add(s,item,work=None):
        s.ix['items'].append(item)
        w=dict(id=item['id'],title=item['title'],sections=['§4.2 S3'],builds='b',interfaces=['x'],tests=[{'id':'t','what':'t'}],exitBars=[{'bar':'0 misses','when':'here'}],checker='c',extends=[],creates=[])
        if work: w.update(work)
        s.work.append(w)
    def rewave(s):
        ids={i['id']:i for i in s.ix['items']}; memo={}
        def wv(a):
            if a not in memo:
                memo[a]=max((wv(d)+1 for d in ids[a]['dependsOn']),default=0)
            return memo[a]
        moved=[]
        for i in s.ix['items']:
            n=wv(i['id'])
            if n!=i['wave']: moved.append((i['id'],i['wave'],n)); i['wave']=n
        return moved
    def chain(s,a):
        ids={i['id']:i for i in s.ix['items']}; memo={}
        def ch(a):
            if a not in memo:
                b=max((ch(d) for d in ids[a]['dependsOn']),key=lambda t:t[0],default=(0,[]))
                memo[a]=(b[0]+float(ids[a]['hours']),b[1]+[a])
            return memo[a]
        if a is None: return max((ch(i['id']) for i in s.ix['items']),key=lambda t:t[0])
        return ch(a if a.startswith('M1-') else 'M1-'+a)
    def anc(s,a):
        ids={i['id']:i for i in s.ix['items']}
        seen=set(); st=[a if a.startswith('M1-') else 'M1-'+a]
        while st:
            x=st.pop()
            for d in ids[x]['dependsOn']:
                if d not in seen: seen.add(d); st.append(d)
        return seen
    def report(s,full=True):
        mv=s.rewave(); s.sync()
        print('moved',len(mv),' '.join(f'{a[3:]}:{x}>{y}' for a,x,y in mv))
        red,anc=V.check(s.ix,s.work,V.universe(),s.exports,s.m0)
        for r in red: print('RED',r)
        print(len(red),'red; waves',max(i['wave'] for i in s.ix['items'])+1)
        L=s.chain(None); print('longest',L[0],' > '.join(x[3:] for x in L[1]))
        for a in ('M1-pic-01',s.ix['firstGolden']):
            c=s.chain(a); print(a,c[0],len(s.anc(a)),' > '.join(x[3:] for x in c[1]))
if __name__=='__main__':
    W=World(); W.report()
