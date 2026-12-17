import fs from 'node:fs';
import path from 'node:path';

const TARGET_DIRS = ['client/src', 'controllers', 'routes', 'frontend'];
const EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.ejs']);

function scan(dir) {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.vite', '_backup_before_api'].includes(entry.name)) {
        continue;
      }
      scan(fullPath);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (line.includes('/api/') || line.includes('TODO:')) {
          console.log(`${fullPath}:${idx + 1}: ${line.trim()}`);
        }
      });
    }
  }
}

for (const dir of TARGET_DIRS) {
  scan(dir);
}