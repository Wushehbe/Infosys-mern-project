import fs from 'node:fs';
import path from 'node:path';

// Adjust directories to match where your frontend/backend code lives
const TARGET_DIRS = ['client/src', 'controllers', 'routes', 'frontend'];
const EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.ejs']);

const simpleReplacements = [
  // Auth
  { from: '/loginvalue', to: '/api/login' },

  // Flights
  { from: '/searchflights', to: '/api/flights' },
  { from: '/flightdetails/', to: '/api/flights/' },

  // Bookings
  {
    from: '/booking/',
    to: '/api/bookings',
    note: '/* TODO: move flightId into request body: { flightId, ...passenger } */',
  },
  { from: '/bookingconfirmation/', to: '/api/bookings/' },
  { from: '/mybookings', to: '/api/bookings' },

  // Profile
  { from: '/myprofile', to: '/api/profile' },
];

// Suffix replacements for /:id routes so /api/bookings/:id becomes /api/bookings/:id/pay or /cancel
const suffixReplacements = [
  { from: '/payment/', suffix: '/pay' },
  { from: '/cancellation/', suffix: '/cancel' },
];

function walk(dir) {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.vite') {
        continue;
      }
      walk(fullPath);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      processFile(fullPath);
    }
  }
}

function applySuffixRoute(content, from, suffix) {
  // Matches string literals or template literals like '/payment/123' or `/payment/${id}`
  const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const quoteRegex = new RegExp(`(["'\`])${escapedFrom}([^"'\`\\s)]+)\\1`, 'g');

  return content.replace(quoteRegex, (_match, quote, idPart) => {
    const cleanId = idPart.replace(/\/+$/, '');
    return `${quote}/api/bookings/${cleanId}${suffix}${quote}`;
  });
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  for (const { from, suffix } of suffixReplacements) {
    if (content.includes(from)) {
      content = applySuffixRoute(content, from, suffix);
    }
  }

  for (const { from, to, note } of simpleReplacements) {
    if (!content.includes(from)) continue;
    content = content.replaceAll(from, to);

    if (note && !content.includes(note)) {
      content = `${note}\n${content}`;
    }
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

for (const dir of TARGET_DIRS) {
  walk(dir);
}

console.log('Done. Review git diff before committing.');