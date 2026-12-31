import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const pub = resolve(root, 'public');

const config = JSON.parse(readFileSync(resolve(root, 'site.config.json'), 'utf8'));

function writeJSON(relPath, data) {
  const full = resolve(pub, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// 1. Copy central config to public/data/config.json
writeJSON('data/config.json', config);

// 2. Generate Spotlight search.json
const searchEntries = [
  { g: 'Pages', t: 'Home', u: '/', s: 'Bento grid portfolio & widgets', w: 'home bento widgets', i: 'home' },
  { g: 'Pages', t: 'About', u: '/about/', s: `${config.person.name} — ${config.person.role}`, w: 'about bio notes skills', i: 'notes' },
  { g: 'Pages', t: 'Writing', u: '/writing/', s: 'Essays, notes, and articles', w: 'writing blog essays articles', i: 'writing' },
  { g: 'Pages', t: 'Projects', u: '/projects/', s: 'Selected builds and case studies', w: 'projects work portfolio', i: 'projects' },
  { g: 'Pages', t: 'Newsletter', u: '/newsletter/', s: config.newsletter.name, w: 'newsletter subscribe messages', i: 'mail' },
  { g: 'Pages', t: 'Books', u: '/books/', s: 'Reading shelf and live ratings', w: 'books reading shelf', i: 'books' },
  { g: 'Pages', t: 'Activity', u: '/activity/', s: 'Live telemetry, globe & web vitals', w: 'activity stats analytics globe', i: 'stocks' },
  ...config.writing.map((w) => ({
    g: 'Writing',
    t: w.title,
    u: `/writing/#${w.slug}`,
    s: `${w.topic} · ${w.status || 'Draft'} · ${w.summary}`,
    w: `${w.topic} ${w.title}`,
    i: 'writing',
  })),
  ...config.projects.map((p) => ({
    g: 'Projects',
    t: p.title,
    u: `/projects/#${p.slug}`,
    s: `${p.role} (${p.company}) · ${p.summary}`,
    w: `${p.topic} ${p.title} ${p.role} ${p.company}`,
    i: 'projects',
  })),
  ...config.projects.flatMap((p) =>
    (p.press || []).map((m) => ({
      g: 'Press',
      t: `${p.title} — ${m.outlet}`,
      u: m.url,
      s: m.title,
      w: `press media ${p.title} ${m.outlet} ${m.title}`,
      i: 'link',
    }))
  ),
  ...config.careerTimeline
    .filter((c) => c.type === 'card')
    .map((c) => ({
      g: 'Career',
      t: `${c.title} — ${c.org}`,
      u: '/#freeform',
      s: c.year,
      w: `${c.title} ${c.org} ${c.year}`,
      i: 'career',
    })),
  ...config.books.map((b) => ({
    g: 'Books',
    t: b.title,
    u: `/books/#${b.slug}`,
    s: `${b.author} · ${b.topic}`,
    w: `${b.author} ${b.topic} ${b.title}`,
    i: 'books',
  })),
  ...config.newsletter.issues.map((issue) => ({
    g: 'Product Inbox',
    t: issue.title,
    u: `/newsletter/#${issue.id}`,
    s: `${issue.status || 'Draft'} · ${issue.preview}`,
    w: `inbox ${issue.title}`,
    i: 'mail',
  })),
  ...config.switcherApps.flatMap((app) =>
    app.links.map((l) => ({
      g: 'Links',
      t: l.title,
      u: l.url,
      s: `${app.name} · ${l.meta}`,
      w: `${app.name} ${l.meta} ${l.title}`,
      i: 'link',
    }))
  ),
];
writeJSON('search.json', searchEntries);

// 3. Generate vCard (.vcf)
const nameParts = config.person.name.split(' ');
const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
const firstName = nameParts[0] || config.person.firstName;
const vcardLines = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  `N:${lastName};${firstName};;;`,
  `FN:${config.person.name}`,
  `TITLE:${config.person.role}`,
  `EMAIL;TYPE=INTERNET:${config.person.email}`,
  `ADR;TYPE=HOME:;;${config.person.location};;;;`,
  ...(config.person.phone ? [`TEL;TYPE=CELL:${config.person.phone}`] : []),
  ...(config.person.website ? [`URL:${config.person.website}`] : []),
  'END:VCARD',
  '',
];
const vcard = vcardLines.join('\r\n');
mkdirSync(resolve(pub, 'assets'), { recursive: true });
writeFileSync(resolve(pub, 'assets/contact.vcf'), vcard, 'utf8');

// 4. Generate Find My walking route (smooth closed loop)
const points = [];
const totalPts = 120;
for (let i = 0; i < totalPts; i++) {
  const t = (i / totalPts) * Math.PI * 2;
  const x = Math.round(160 + 92 * Math.cos(t) + 18 * Math.sin(2 * t));
  const y = Math.round(160 + 68 * Math.sin(t) + 14 * Math.cos(3 * t));
  points.push([x, y]);
}
writeJSON('assets/map/route.json', {
  width: 320,
  height: 320,
  points,
  streets: [config.person.cityLabel, 'Valencia St', '24th St', 'Dolores Park'],
});

// 5. Generate build telemetry for /activity/
let commits = 1;
try {
  commits = Number(execSync('git rev-list --count HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()) || 1;
} catch {
  commits = 1;
}
const builtAt = new Date().toISOString();
writeJSON('activity/build.json', { builtAt, version: builtAt.slice(0, 10) });
writeJSON('activity/built.json', {
  commits,
  files: 35,
  builtAt,
  stack: 'Vanilla HTML/CSS/ES Modules + Cloudflare Worker',
});

// 6. Generate static SEO-ready HTML for published articles, sitemap.xml, and robots.txt
const siteOrigin = (process.env.SITE_URL || config.person.website || '').replace(/\/$/, '');
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const publishedArticles = config.writing.filter((w) => w.status === 'Published' && w.content?.length);
for (const art of publishedArticles) {
  const relUrl = `/writing/${art.slug}/`;
  const fullUrl = siteOrigin ? `${siteOrigin}${relUrl}` : relUrl;
  const seoTitle = art.seoTitle || `${art.title} · ${config.person.name}`;
  const metaDesc = art.metaDescription || art.summary || '';
  const ogImg = art.coverImage ? (siteOrigin ? `${siteOrigin}${art.coverImage}` : art.coverImage) : '';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: art.title,
    description: metaDesc,
    datePublished: art.date,
    author: {
      '@type': 'Person',
      name: config.person.name,
    },
    ...(ogImg ? { image: ogImg } : {}),
    mainEntityOfPage: fullUrl,
  };

  const articleHtml = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(seoTitle)}</title>
  <meta name="description" content="${esc(metaDesc)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${esc(fullUrl)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(seoTitle)}" />
  <meta property="og:description" content="${esc(metaDesc)}" />
  <meta property="og:url" content="${esc(fullUrl)}" />
  ${ogImg ? `<meta property="og:image" content="${esc(ogImg)}" />` : ''}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(seoTitle)}" />
  <meta name="twitter:description" content="${esc(metaDesc)}" />
  ${ogImg ? `<meta name="twitter:image" content="${esc(ogImg)}" />` : ''}
  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" />
  <link rel="stylesheet" href="/css/styles.css" />
  <link rel="stylesheet" href="/css/glass.css" />
  <link rel="stylesheet" href="/css/spotlight.css" />
  <link rel="stylesheet" href="/css/subpages.css" />
  <link rel="stylesheet" href="/css/article.css" />
</head>
<body data-page="article">
  <button class="theme-toggle" aria-label="Toggle theme"></button>
  <nav class="nav" aria-label="Primary">
    <a href="/" data-nav="home">Home</a>
    <a href="/about/" data-nav="about">About</a>
    <a href="/writing/" data-nav="writing" aria-current="page">Writing</a>
    <a href="/projects/" data-nav="projects">Projects</a>
    <a href="/newsletter/" data-nav="newsletter">Newsletter</a>
    <span class="nav-divider" aria-hidden="true"></span>
    <button class="nav-search" data-open-spotlight aria-label="Search">🔍</button>
  </nav>

  <main class="page" data-article-root>
    <div style="margin-bottom:18px">
      <a href="/writing/" class="label" style="display:inline-flex;align-items:center;gap:6px">← Back to Writing</a>
    </div>
    <section class="art-hero">
      <div class="art-hero-card">
        <div>
          <span class="label">${esc(art.topic)} · ${esc(art.status)}</span>
          <h1 class="art-hero-title">${esc(art.title)}</h1>
          <p class="art-hero-lead">${esc(art.summary)}</p>
        </div>
      </div>
    </section>
    <section class="art-layout">
      <aside class="art-aside"></aside>
      <article class="art-prose"></article>
    </section>
    <section class="art-keep-reading"></section>
  </main>

  <script type="module" src="/js/boot.js"></script>
</body>
</html>
`;
  const artDir = resolve(pub, `writing/${art.slug}`);
  mkdirSync(artDir, { recursive: true });
  writeFileSync(resolve(artDir, 'index.html'), articleHtml, 'utf8');
}

const sitemapRoutes = [
  '/',
  '/about/',
  '/writing/',
  '/projects/',
  '/newsletter/',
  '/books/',
  '/activity/',
  ...publishedArticles.map((a) => `/writing/${a.slug}/`),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes.map((r) => `  <url><loc>${esc(siteOrigin ? `${siteOrigin}${r}` : r)}</loc><lastmod>${builtAt.slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync(resolve(pub, 'sitemap.xml'), sitemapXml, 'utf8');

const robotsTxt = `User-agent: *
Allow: /
${siteOrigin ? `Sitemap: ${siteOrigin}/sitemap.xml\n` : '# Set SITE_URL or person.website before deploy for absolute Sitemap URL\nSitemap: /sitemap.xml\n'}`;
writeFileSync(resolve(pub, 'robots.txt'), robotsTxt, 'utf8');

console.log(`Built search.json (${searchEntries.length} entries), config.json, contact.vcf, route.json, ${publishedArticles.length} static article page(s), sitemap.xml, robots.txt, and activity metadata.`);
