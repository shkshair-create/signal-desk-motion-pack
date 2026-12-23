#!/usr/bin/env node
// Writes props.json next to each scene from the scene's defaults, so people can edit text and colours without code.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = process.argv.slice(2);
for (const d of dirs) {
  const scene = path.join(REPO, d, 'scene.js');
  const mod = await import(pathToFileURL(scene).href);
  const out = path.join(REPO, d, 'props.json');
  fs.writeFileSync(out, JSON.stringify(mod.default.defaults, null, 2) + '\n');
  console.log('props', d);
}
