// the smallest same-entity loss
import {go} from './hand2.mts';
go('E: e own collinear point on e\'s own other-role run, another chain over it and gone',[[1500,2000]],'e',(p)=>[['e L1',()=>K.put(p,1,[[1000,2000],[3000,2000]],'e')],['e kerb L2',()=>K.put(p,2,[[1200,2000],[1500,2000],[1800,2000]],'e','kerb')],['x',()=>K.put(p,1,[[1500,2000],[1500,3000]],'x')],['drop x',()=>K.drop(p,1,'x')]]);
import {k as K} from './hand2.mts';
