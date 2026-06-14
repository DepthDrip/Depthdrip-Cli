import fs from 'fs/promises';
import path from 'path';

export async function parseManifest(filePath: string) {
  const full = path.resolve(filePath);
  const raw = await fs.readFile(full, 'utf8');
  const json = JSON.parse(raw);
  const deps = Object.assign({}, json.dependencies || {}, json.devDependencies || {});
  return { name: json.name || path.basename(process.cwd()), deps };
}

export default { parseManifest };
