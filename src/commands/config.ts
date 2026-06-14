import fs from 'fs';
import os from 'os';
import path from 'path';

const CONFIG_PATH = path.join(os.homedir(), '.depthdrip', 'config.json');

export default async function config() {
  console.log('Config stored at', CONFIG_PATH);
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    console.log(raw);
  } catch {
    console.log('No config yet — run commands to set defaults.');
  }
}
