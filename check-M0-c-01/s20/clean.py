import shutil,os
W='/home/user/maps-scratch/waves/check-M0-c-01/'
for m in('m1','m5'):
    for r,d,f in os.walk(W+m):
        if 'node_modules' in d: shutil.rmtree(r+'/node_modules'); d.remove('node_modules')
