import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// Looks for ../../../shared/items.json (monorepo) then ../data/items.json (deployed server-only).
const candidates = [
  path.resolve(here, '../../../shared/items.json'),
  path.resolve(here, '../data/items.json'),
];

export function loadSharedItems() {
  for (const file of candidates) {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  }
  throw new Error('shared/items.json not found. Copy it to server/src/data/items.json when deploying the server alone.');
}
