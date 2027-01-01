import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const source = 'dist/tools.jar';
const chunkSize = 2_700_000;
const bytes = await readFile(source);
const dir = 'dist/tools-parts';
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });

const parts = [];
for (let offset = 0, index = 0; offset < bytes.length; offset += chunkSize, index += 1) {
  const name = `part-${String(index).padStart(2, '0')}`;
  await writeFile(`${dir}/${name}`, bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)));
  parts.push(name);
}
await writeFile(`${dir}/manifest.json`, JSON.stringify({ bytes: bytes.length, parts }));
await rm(source);
console.log(`split tools.jar into ${parts.length} parts under 2.9 MB`);
