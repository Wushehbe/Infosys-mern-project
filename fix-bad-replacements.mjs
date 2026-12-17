import fs from 'node:fs';
import path from 'node:path';

const TARGET_DIRS = ['controllers', 'routes', 'frontend', 'client/src'];
const EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.ejs']);

const viewPathFixes = [
  ['publicpage/api/flights', 'publicpage/searchflights'],
  ['publicpage/api/bookings', 'publicpage/mybookings'],
  ['publicpage/api/profile', 'publicpage/myprofile'],
];

function walk(dir) {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.vite', '_backup_before_api'].includes(entry.name)) {
        continue;
      }
      walk(fullPath);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      repairFile(fullPath);
    }
  }
}

function repairFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  // 1. Restore EJS template names inside res.render(...)
  for (const [broken, fixed] of viewPathFixes) {
    content = content.replaceAll(broken, fixed);
  }

  // 2. Fix /api/bookings:flightId -> /api/bookings
  content = content.replaceAll('/api/bookings:flightId', '/api/bookings');

  // 3. Fix /api/bookings<%= flight._id %> -> /api/bookings (and keep flightId in hidden/form input)
  content = content.replace(
    /\/api\/bookings<%\s*=\s*flight\._id\s*%>/g,
    '/api/bookings'
  );

  // 4. Remove bare top-level TODO comment in .ejs files so it doesn't print on screen
  if (filePath.endsWith('.ejs')) {
    content = content.replace(
      /^\/\* TODO: move flightId into request body: \{ flightId, \.\.\.passenger \} \*\/\r?\n/m,
      ''
    );
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Repaired: ${filePath}`);
  }
}

for (const dir of TARGET_DIRS) {
  walk(dir);
}

console.log('Done. Re-run `node check-apilines.mjs` to verify.');