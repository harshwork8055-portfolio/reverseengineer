import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const pub = resolve(root, 'public');
const storeFile = resolve(root, '.local-data.json');
const PORT = Number(process.env.PORT || 4321);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.vcf': 'text/vcard; charset=utf-8',
};

function readStore() {
  if (!existsSync(storeFile)) {
    return {
      visitsToday: 18,
      visitsWeek: 342,
      ratings: {
        'the-design-of-everyday-things': { average: 4.9, count: 14 },
        'working-in-public': { average: 4.7, count: 9 },
        'the-creative-act': { average: 4.8, count: 11 },
      },
      subscribers: [],
      latest: [
        { at: new Date().toISOString(), country: 'US', section: '/' },
        { at: new Date().toISOString(), country: 'GB', section: '/projects/' },
      ],
    };
  }
  return JSON.parse(readFileSync(storeFile, 'utf8'));
}

function writeStore(data) {
  writeFileSync(storeFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function sendJSON(res, status, data) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolveBody) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolveBody(raw));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const { pathname } = url;

  if (pathname === '/api/stats' && req.method === 'GET') {
    const db = readStore();
    return sendJSON(res, 200, {
      now: new Date().toISOString(),
      today: { now: db.visitsToday, before: 12, series: [2, 5, 7, 11, 14, db.visitsToday] },
      countries: { now: 24, before: 19, series: [14, 16, 18, 20, 22, 24] },
      week: { now: db.visitsWeek, before: 289, series: [42, 88, 145, 201, 268, 310, db.visitsWeek] },
    });
  }

  if (pathname === '/api/activity' && req.method === 'GET') {
    const db = readStore();
    return sendJSON(res, 200, {
      now: new Date().toISOString(),
      today: { now: db.visitsToday, before: 12, series: [2, 5, 7, 11, 14, db.visitsToday] },
      countries: { now: 24, before: 19, series: [14, 16, 18, 20, 22, 24] },
      week: { now: db.visitsWeek, before: 289, series: [42, 88, 145, 201, 268, 310, db.visitsWeek] },
      latest: db.latest,
      places: [
        { country: 'US', visits: 148 },
        { country: 'GB', visits: 64 },
        { country: 'DE', visits: 41 },
        { country: 'JP', visits: 32 },
        { country: 'CA', visits: 29 },
      ],
      lighthouse: { performance: 98, accessibility: 100, bestPractices: 100, seo: 100, device: 'mobile' },
    });
  }

  if (pathname === '/cdn-cgi/trace' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('fl=00f00\nh=localhost\nip=127.0.0.1\ncolo=LOCAL\nloc=US\n');
  }

  if (pathname === '/api/ratings') {
    const db = readStore();
    if (req.method === 'GET') return sendJSON(res, 200, { ratings: db.ratings });
    if (req.method === 'POST') {
      const raw = await parseBody(req);
      try {
        const { slug, rating } = JSON.parse(raw);
        const score = Number(rating);
        if (!slug || !(score >= 1 && score <= 5)) return sendJSON(res, 400, { error: 'Invalid rating' });
        const cur = db.ratings[slug] || { average: 0, count: 0 };
        const nextCount = cur.count + 1;
        const nextAvg = Number(((cur.average * cur.count + score) / nextCount).toFixed(2));
        db.ratings[slug] = { average: nextAvg, count: nextCount };
        writeStore(db);
        return sendJSON(res, 200, { ok: true, rating: db.ratings[slug] });
      } catch {
        return sendJSON(res, 400, { error: 'Bad JSON' });
      }
    }
  }

  if (pathname === '/api/subscribe' && req.method === 'POST') {
    const raw = await parseBody(req);
    let email = '';
    try {
      email = String(JSON.parse(raw).email || '').trim().toLowerCase();
    } catch {
      const params = new URLSearchParams(raw);
      email = String(params.get('email') || '').trim().toLowerCase();
    }
    if (!email || !email.includes('@')) return sendJSON(res, 400, { error: 'Valid email required' });
    const db = readStore();
    if (!db.subscribers.some((s) => s.email === email)) {
      db.subscribers.push({ email, at: new Date().toISOString() });
      writeStore(db);
    }
    return sendJSON(res, 200, { ok: true, message: 'Subscribed! Welcome aboard.' });
  }

  // Static files
  let target = resolve(pub, '.' + pathname);
  if (!target.startsWith(pub)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (existsSync(target) && statSync(target).isDirectory()) {
    target = resolve(target, 'index.html');
  }
  if (!existsSync(target)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    return res.end('Not found');
  }

  if (pathname.endsWith('/') || pathname.endsWith('.html')) {
    const db = readStore();
    db.visitsToday += 1;
    db.visitsWeek += 1;
    db.latest = [{ at: new Date().toISOString(), country: 'LOCAL', section: pathname }, ...db.latest].slice(0, 15);
    writeStore(db);
  }

  const ext = extname(target);
  res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
  res.end(readFileSync(target));
});

server.listen(PORT, () => {
  console.log(`Dev server running at http://localhost:${PORT}`);
});
