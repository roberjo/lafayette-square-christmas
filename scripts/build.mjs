// Bundles everything into one file, dist/index.html. With --serve it also rebuilds on each visit at localhost:5180.
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
export async function make() {
  const r = await build({ entryPoints: [root + 'src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, external: ['zlib', 'fs'], legalComments: 'none' });
  const note = `/* Tree drawing by Codixel, github.com/mankidev/codixel\n${readFileSync(root + 'vendor/codixel-LICENSE', 'utf8')}*/`;
  const html = readFileSync(root + 'index.html', 'utf8').replace('<script type="module" src="src/main.js"></script>', () => `<script>${note}\n${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`);
  mkdirSync(root + 'dist', { recursive: true }); writeFileSync(root + 'dist/index.html', html); return html;
}
const html = await make(); console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB`);
if (process.argv.includes('--serve')) { createServer(async (q, s) => { if (q.url !== '/') { s.writeHead(404).end(); return; } try { s.writeHead(200, { 'content-type': 'text/html' }).end(await make()); } catch (e) { s.writeHead(500).end(String(e)); } }).listen(5180, '127.0.0.1', () => console.log('http://localhost:5180')); }
