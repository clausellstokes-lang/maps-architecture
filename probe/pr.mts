const P=process.argv[2];
const S=await import(P+'/packages/layout/test/growth/s5ab/support.ts'); console.log(Object.keys(S).join(' '));
