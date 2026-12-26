import json,sys
# frame:walled in hectares, four kinds, seeds 1 to 4
F=['100:8','200:20','400:36','400:90','900:30','900:120','1600:220','2500:110','2500:330','2500:450','3600:600','6400:900']
for f in F:
    for k in ('flat','river','relief-60','relief-3000'):
        print(k,f.replace(':',' '),'1,2,3,4')
