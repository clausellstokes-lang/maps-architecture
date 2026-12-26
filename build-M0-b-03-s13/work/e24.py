exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
import re
T='packages/testkit/test/layout/infill-fabric/'
p=T+'squared.test.ts'
s=open(R+p).read()
s=s.replace("      console.log('SQ', i, JSON.stringify(chainOf(c.plat, lane.id)), lane.width);\n","").replace("SQUARED[i]?.chain","SQUARED[i].chain")
a=s.index("  106: { chain"); b=s.index("};",a)
s=s[:a]+'''  309: { chain: [[-234599, 23356], [-232822, 523]], widthCm: 480.6138432945782 },
  1274: { chain: [[230296, -126611], [232479, -126321], [238753, -128236]], widthCm: 358.84603041510695 },
  1920: { chain: [[-236181, -225785], [-232592, -226735], [-231279, -225760]], widthCm: 385.9167917208956 },
  2123: { chain: [[164974, 188708], [169219, 187042], [171125, 187391]], widthCm: 313.0405539950529 },
  4144: { chain: [[-224833, 227064], [-224229, 232604], [-222544, 233443]], widthCm: 331.5019657835486 },
  4259: { chain: [[-124666, 172036], [-122450, 172577], [-97608, 170034]], widthCm: 359.48463353010345 },
'''+s[b:]
open(R+p,'w').write(s)
