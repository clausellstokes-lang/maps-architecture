const root = process.argv[2];
const { deriveSpike } = await import(`${root}/bench/src/site/compose.ts`);
const { fixtureNamed } = await import(`${root}/bench/src/site/fixtures.ts`);
const d = deriveSpike(fixtureNamed('relief-60'), 23, 'default', 'test');
console.log(JSON.stringify(d.report.bugs).slice(0, 900));
