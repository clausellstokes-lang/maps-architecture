# maps a line number of the design at 6789ae51 (the numbers the plan uses) to the line at HEAD
import re,subprocess,sys
R='/home/user/maps-architecture/'
def show(ref,f): return subprocess.run(['git','-C',R,'show',f'{ref}:{f}'],capture_output=True,text=True).stdout.split('\n')
def hunks(f):
    d=subprocess.run(['git','-C',R,'diff','-U0','6789ae51','HEAD','--',f],capture_output=True,text=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r'^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@',d,re.M)]
H={}
def new(f,n):
    if f not in H: H[f]=(hunks(f),show('6789ae51',f),show('HEAD',f))
    h,old,now=H[f]; off=0
    for a,b,c,e in h:
        if b==0:
            if n>a: off=(c+e)-(a+1)
            else: break
        else:
            if n>=a+b: off=(c+e)-(a+b)
            elif n>=a: return None
            else: break
    t=n+off; assert old[n-1]==now[t-1],(f,n,t); return t
if __name__=='__main__':
    A='docs/ARCHITECTURE.md'; V='docs/volumes/V11-content.md'
    import glob
    V=[x for x in glob.glob(R+'docs/volumes/V11*')][0].replace(R,'')
    print(V)
    cites=dict(F36=[8503,8510,6203,7054,1194,1197,7649,7691],F37=[14019,14020,14021,14040],F10=[6067,6786,5826],F9=[1566,1745,8063,10245],F11=[6876,6938],F22=[16494],F24=[6091],F15=[15988,15240],F25=[3972,17163,17147,3964],F3=[22985],F31=[3767,3541,19074],F19=[20910,20919,20921,20926],F8=[5945,6086],F14=[11187,11185],F4=[5981],F32=[13315],F16=[16594],F28=[6749,6752,6754,6803],F30=[19610,21499],F42=[20595,20613],F29=[6197,13514,22068],F33=[19052,22004],F34=[17625],F35=[7579,1248],F18=[1528,1555],F13=[10277],F27=[16417],F41=[564,17267,17520],F43=[15990],F38=[18182],F17=[18841],F5=[5902],F20=[1213])
    for k,v in cites.items():
        o=[]
        for n in v:
            try: o.append(f'{n}->{new(A,n)}')
            except Exception as e: o.append(f'{n}: {type(e).__name__}')
        print(k,' '.join(o))
    v11=dict(F36=[1629],F2=[],F11=[2347,2369,2395],F22=[1506,1578,1579,1587,1588,1589,1590,1595,1610,1614,1639,1641,1540],F20=[2087,2107],F23=[3627],F27=[3606,5119,3609],F16=[])
    for k,v in v11.items(): print(k,'V11',' '.join(f'{n}->{new(V,n)}' for n in v))
