# fold.py <store>: LINE 4's figures per group, from one record per derivation
import json,glob,sys
md=lambda a:(sorted(a)[len(a)//2]+sorted(a)[(len(a)-1)//2])/2 if a else None
G={}
for f in glob.glob(sys.argv[1]+'/relief-*.json'):
  d=json.load(open(f)); G.setdefault(d['fixture']+' '+d['config'],[]).append(d)
for g,L in sorted(G.items()):
  E=[d for d in L if d['extra']]; off=[d['extra']['report']['districts']-d['extra']['report']['nd'] for d in E]; W=[]
  for d in E:
    w=[x[1] for x in d['extra']['wards']]; a=[x[1] for x in d['extra']['areas']]
    if w: W.append(md(w)<md(a))
  top=[sum(x[1]>d['extra']['report']['bandHa'][1] for x in d['extra']['areas']) for d in E]
  big=max(max(x[1] for x in d['extra']['areas'])*d['extra']['report']['nd']/d['extra']['report']['landHa'] for d in E)
  dist=[x[2] for d in E for x in d['extra']['wards'] if x[2] is not None]
  c=lambda k:sum(d['record']['districts'][k] for d in E)
  print(f"{g}: {len(L)} derivations, S6 refused or not reached {sorted(d['seed'] for d in L if not d['extra'])}; count within 1: {sum(abs(o)<=1 for o in off)} (off {min(off)}..{max(off)}, median {md(off)}); wards below: {sum(W)} of {len(W)}; contained {c('samplesContained')} of {c('samples')}, unowned {c('unownedByStage')}; below the floor {c('belowFloor')/len(E):.1f} a town; over the top {sum(top)/len(E):.1f} a town, largest {big:.2f} x mean; ward to gate max {max(dist):.1f} m, over 50 m {sum(x>50 for x in dist)} of {len(dist)}; S6 p50 {md([d['stageMs']['S6'] for d in E]):.0f} ms")
