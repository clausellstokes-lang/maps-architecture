import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({
  resolve(s, c, n) {
    if (s.startsWith('.') && s.endsWith('.js') && c.parentURL) { const u = new URL(s.replace(/\.js$/, '.ts'), c.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true }; }
    return n(s, c); },
  load(u, c, n) { if (u.endsWith('.json')) return { format: 'module', source: 'export default ' + readFileSync(fileURLToPath(u), 'utf8'), shortCircuit: true }; return n(u, c); },
});
