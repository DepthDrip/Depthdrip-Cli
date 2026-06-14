import fs from 'fs/promises';
import toml from 'toml';

export async function parseCargo(filePath: string) {
  const raw = await fs.readFile(filePath, 'utf8');
  const parsed = toml.parse(raw);
  const deps = parsed.dependencies || {};
  return { name: parsed.package?.name || 'cargo-project', deps };
}

export default { parseCargo };
