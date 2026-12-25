def r(k,*rs):
    o=[]
    for a in rs:
        a=a if isinstance(a,tuple) else (a,a)
        o+=[f'{k}:{s}' for s in range(a[0],a[1]+1)]
    return o
L=r('r3000t',(1,100))+r('river900',(1,30))+r('north900',(1,30))+r('small',(1,60))+r('ep20',(1,60))+r('smallriver',(1,60))+r('flat900',(1,40))+r('r60t',(1,40))+r('flat',(1,12))+r('river',(1,4),(303,308))+r('r3000',(3,18),109)
if __name__=='__main__': print(len(L))
