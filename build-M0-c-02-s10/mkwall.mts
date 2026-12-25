const R = '/home/user/maps-architecture/plat/packages/layout/';
const { flatFixture, s3Slice } = await import(R+'src/index.ts') as any; const { commitSite } = await import(R+'test/enceinte/support.ts') as any;
import { writeFileSync } from 'node:fs';
const c = commitSite(flatFixture(1)); console.log(c.commit.traced.report.course);
writeFileSync(R+'test/enceinte/fixtures/wall-flat-1.json', JSON.stringify(c.commit.traced.line.map((q:any)=>[q.x,q.y]))+'\n');
