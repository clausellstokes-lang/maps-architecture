import json
D='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/'
A=[]
for s in [1,3,7]: A.append(dict(fix='flat',seed=s))
for s in range(1,31): A.append(dict(fix='river',seed=s))
for s in [33,42,76,84,91,190]: A.append(dict(fix='river',seed=s))
for s in range(1,21): A.append(dict(fix='relief',seed=s))
A.append(dict(fix='relief',seed=38,limitM=15)); 
for s in range(1,31): A.append(dict(fix='river',seed=s,centre=[60,300],limitM=15))
for s in range(1,16): A.append(dict(fix='relief',seed=s,centre=[60,300],limitM=15))
for s in (20,): A.append(dict(fix='river',seed=s,centre=[60,300],widthM=45))
for s in (25,): A.append(dict(fix='river',seed=s,centre=[60,300],widthM=60))
for s in range(1,21): A.append(dict(fix='river',seed=s,area=400,walled=30))
A+= [dict(fix='river',seed=84,limitM=40),dict(fix='river',seed=9,limitM=40),dict(fix='relief',seed=9,limitM=40),dict(fix='relief',seed=20,limitM=40),dict(fix='relief',seed=13,limitM=40),dict(fix='river',seed=190,limitM=15)]
json.dump(A,open(D+'jobs-all.json','w'))
for i in range(3): json.dump(A[i::3],open(D+f'jobs-{i}.json','w'))
print(len(A))
