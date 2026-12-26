F='/home/user/maps-scratch/waves/build-M0-a-05-fix-s21/tree/packages/kernel/test/insert/step3-5/'
s=open(F+'shapeOracle.test.ts').read()
s=s.replace("    rekey(q, ['kerb', ROLE], 'C', 'D');\n","    const show=(t:string)=>process.stderr.write(t+' flags '+q.vertices.flags[vertexAtPoint(q,...V)]+' '+JSON.stringify(outgoing(q, vertexAtPoint(q,...V)).map((h)=>rowsOn(q,'edge',h).map((r)=>roleInfo(q.roles.kind[r]).name+'/'+idOf(q,q.roles.entity[r])+'/L'+q.roles.level[r]).join(' ')))+'\\n');show('a');\n    rekey(q, ['kerb', ROLE], 'C', 'D');show('b');\n")
s=s.replace("import { addRole,","import { idOf, outgoing, addRole,")
open(F+'zz.test.ts','w').write(s)
