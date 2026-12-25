import json,glob,os,collections,sys
D='/home/user/maps-scratch/waves/check-M0-c-05/s9/census/'
keys=['unmarked','bearingTo','falseX','unjoinedEnd','unjoinedMeet','unjoinedMeetMulti','provisional','lineEnds','stray','noVertex','runs','out52','out500','outLenM']
tot={'B':collections.Counter(),'T':collections.Counter()}; rows=[]; n=0
ref={'B':collections.Counter(),'T':collections.Counter()}
for fb in sorted(glob.glob(D+'B/*.json'), key=lambda p:(os.path.basename(p).split('-')[0], int(os.path.basename(p).split('-')[1][:-5]))):
    name=os.path.basename(fb)[:-5]; ft=D+'T/'+name+'.json'
    if not os.path.exists(ft): continue
    b=json.load(open(fb)); t=json.load(open(ft)); n+=1
    for s,r in (('B',b),('T',t)):
        if not r.get('ok'): tot[s]['notok']+=1; continue
        for k in keys: tot[s][k]+=r['counts'][k]
        tot[s]['outMaxCm']=max(tot[s]['outMaxCm'],r['counts']['outMaxCm'])
        rf=r['refused']
        ref[s]['growth.refused']+=sum(sum(x.values()) for x in rf['growth']); ref[s]['batchRefused']+=sum(1 for x in rf['batch'] if x); ref[s]['prune.refused']+=sum(sum(x.values()) for x in rf['prune'])
        ref[s]['W_END_UNMARKED']+=sum(x.get('W_END_UNMARKED',0) for x in rf['intermediates']); ref[s]['fnum reject']+=sum(1 for x in rf['fnum'] if x.startswith('reject')); ref[s]['fnum re_propose']+=sum(1 for x in rf['fnum'] if x.startswith('re_propose'))
        ref[s]['streets']+=r['nStreets']; ref[s]['ways']+=r['nWays']
    if not (b.get('ok') and t.get('ok')): rows.append((name,'NOTOK',b.get('error','')[:100],t.get('error','')[:100])); continue
    d=[]
    if b['root']!=t['root']: d.append('root')
    if b['geomHash']!=t['geomHash']: d.append('lines')
    elif b['linesHash']!=t['linesHash']: d.append('numbers')
    if b['junctionsHash']!=t['junctionsHash']: d.append('junctions')
    if b['waysHash']!=t['waysHash'] and 'lines' not in d and 'numbers' not in d: d.append('ways-record')
    if json.dumps(b['streets'])!=json.dumps(t['streets']): d.append('streets-record')
    signs=[k for k in ['unmarked','falseX','unjoinedEnd','provisional','out52','stray','lineEnds'] if b['counts'][k]>0]
    rows.append((name,'+'.join(d) or 'equal', ','.join(f"{k}={b['counts'][k]}" for k in signs), f"ways {b['nWays']}->{t['nWays']} fnum {len(b['refused']['fnum'])}->{len(t['refused']['fnum'])} root {str(b['root'])[:8]}->{str(t['root'])[:8]}"))
print(n,'pairs'); print('B',dict(tot['B'])); print('T',dict(tot['T'])); print('refusals B',dict(ref['B'])); print('refusals T',dict(ref['T']))
c=collections.Counter((r[0].split('-')[0], 'equal' if r[1]=='equal' else 'differs') for r in rows); print(dict(c))
if len(sys.argv)>1:
    for r in rows:
        if r[1]!='equal': print('  ','\t'.join(r))
    print('differ with no sign read on B:',[r[0] for r in rows if r[1]!='equal' and not r[2]])
