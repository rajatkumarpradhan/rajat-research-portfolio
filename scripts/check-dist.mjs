import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const LIMIT = 2.9 * 1000 * 1000;
const root = 'dist';
const tooBig = [];

async function walk(dir) {
  for (const name of await readdir(dir)) {
    const path = join(dir, name);
    const info = await stat(path);
    if (info.isDirectory()) await walk(path);
    else if (info.size > LIMIT) tooBig.push(`${path} ${info.size}`);
  }
}

await walk(root);
const worker = await stat('dist/_worker.js').catch(() => null);
if (!worker) {
  console.error('dist/_worker.js is missing');
  process.exit(1);
}
if (tooBig.length) {
  console.error('Files over 2.9 MB:\n' + tooBig.join('\n'));
  process.exit(1);
}
console.log('dist/_worker.js present; every file is within 2.9 MB');
