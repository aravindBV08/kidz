// Copies /shared/items.json into the client so the client works offline and deploys on its own.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '../../shared/items.json');
const dst = path.resolve(here, '../src/data/items.json');
if (fs.existsSync(src)) {
  fs.copyFileSync(src, dst);
  console.log('[sync-shared] items.json copied');
} else if (!fs.existsSync(dst)) {
  throw new Error('shared/items.json missing and no client copy found');
}
