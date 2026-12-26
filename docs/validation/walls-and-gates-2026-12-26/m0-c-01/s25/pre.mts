for (const kv of (process.env.T ?? '').split(',')) { const [k, v] = kv.split('='); if (v !== undefined) (globalThis as any)['__' + k] = Number(v); }
