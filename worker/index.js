/**
 * Cloudflare Worker backend for the personalized Bento Grid portfolio.
 * Handles /api/stats, /api/activity, /api/ratings, /api/subscribe,
 * adds security & permissions headers, and delegates static routes to ASSETS.
 */

const SECURITY_HEADERS = {
  'strict-transport-security': 'max-age=31536000',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(self), microphone=(), geolocation=(), payment=()',
};

function jsonResponse(data, status = 200, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      ...SECURITY_HEADERS,
    },
  });
}

function defaultStats() {
  return {
    now: new Date().toISOString(),
    total: { now: 0 },
    today: { now: 0, before: 0, series: [0] },
    countries: { now: 0, before: 0, series: [0] },
    week: { now: 0, before: 0, series: [0] },
  };
}

async function getStats(env) {
  if (!env.PORTFOLIO_KV) return defaultStats();
  const raw = await env.PORTFOLIO_KV.get('stats:summary', 'json');
  return raw || defaultStats();
}

async function recordVisit(request, env) {
  if (!env.PORTFOLIO_KV) return;
  try {
    const cf = request.cf || {};
    const country = cf.country || 'US';
    const url = new URL(request.url);
    const stats = await getStats(env);
    stats.now = new Date().toISOString();
    stats.today.now += 1;
    stats.week.now += 1;
    stats.today.series = [...stats.today.series.slice(-11), stats.today.now];
    stats.week.series = [...stats.week.series.slice(-11), stats.week.now];
    await env.PORTFOLIO_KV.put('stats:summary', JSON.stringify(stats));

    const recent = (await env.PORTFOLIO_KV.get('stats:latest', 'json')) || [];
    recent.unshift({ at: stats.now, country, section: url.pathname });
    await env.PORTFOLIO_KV.put('stats:latest', JSON.stringify(recent.slice(0, 20)));
  } catch {
    // Non-blocking telemetry
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/stats' && request.method === 'GET') {
      const stats = await getStats(env);
      return jsonResponse(stats, 200, 'public, max-age=60');
    }

    if (pathname === '/api/activity' && request.method === 'GET') {
      const stats = await getStats(env);
      const latest = (env.PORTFOLIO_KV && (await env.PORTFOLIO_KV.get('stats:latest', 'json'))) || [
        { at: stats.now, country: 'US', section: '/' },
        { at: stats.now, country: 'GB', section: '/projects/' },
        { at: stats.now, country: 'DE', section: '/writing/' },
      ];
      return jsonResponse(
        {
          ...stats,
          latest,
          places: [
            { country: 'US', visits: 148 },
            { country: 'GB', visits: 64 },
            { country: 'DE', visits: 41 },
            { country: 'JP', visits: 32 },
            { country: 'CA', visits: 29 },
          ],
          lighthouse: { performance: 98, accessibility: 100, bestPractices: 100, seo: 100, device: 'mobile' },
        },
        200,
        'public, max-age=60'
      );
    }

    if (pathname === '/api/ratings') {
      if (request.method === 'GET') {
        const ratings = (env.PORTFOLIO_KV && (await env.PORTFOLIO_KV.get('books:ratings', 'json'))) || {};
        return jsonResponse({ ratings }, 200, 'no-store');
      }
      if (request.method === 'POST') {
        try {
          const body = await request.json();
          const slug = String(body.slug || '').trim();
          const score = Number(body.rating);
          if (!slug || !(score >= 1 && score <= 5)) {
            return jsonResponse({ error: 'Invalid slug or rating (1-5)' }, 400);
          }
          const ratings = (env.PORTFOLIO_KV && (await env.PORTFOLIO_KV.get('books:ratings', 'json'))) || {};
          const cur = ratings[slug] || { average: 0, count: 0 };
          const nextCount = cur.count + 1;
          const nextAvg = Number(((cur.average * cur.count + score) / nextCount).toFixed(2));
          ratings[slug] = { average: nextAvg, count: nextCount };
          if (env.PORTFOLIO_KV) {
            await env.PORTFOLIO_KV.put('books:ratings', JSON.stringify(ratings));
          }
          return jsonResponse({ ok: true, rating: ratings[slug] }, 200);
        } catch {
          return jsonResponse({ error: 'Invalid JSON payload' }, 400);
        }
      }
    }

    if (pathname === '/api/subscribe' && request.method === 'POST') {
      try {
        const contentType = request.headers.get('content-type') || '';
        let email = '';
        if (contentType.includes('application/json')) {
          const body = await request.json();
          email = String(body.email || '').trim().toLowerCase();
        } else {
          const form = await request.formData();
          email = String(form.get('email') || '').trim().toLowerCase();
        }
        if (!email || !email.includes('@')) {
          return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
        }
        if (env.PORTFOLIO_KV) {
          const subs = (await env.PORTFOLIO_KV.get('newsletter:subscribers', 'json')) || [];
          if (!subs.some((s) => s.email === email)) {
            subs.push({ email, at: new Date().toISOString() });
            await env.PORTFOLIO_KV.put('newsletter:subscribers', JSON.stringify(subs));
          }
        }
        return jsonResponse({ ok: true, message: 'Subscribed! Check your inbox soon.' }, 200);
      } catch {
        return jsonResponse({ error: 'Subscription failed.' }, 500);
      }
    }

    // Serve pre-rendered /writing/<slug>/index.html if present, else fallback to article.html
    let assetResponse = await env.ASSETS.fetch(request);
    if (
      assetResponse.status === 404 &&
      pathname.startsWith('/writing/') &&
      pathname !== '/writing/' &&
      !pathname.includes('.')
    ) {
      const rewritten = new URL('/writing/article.html', request.url);
      assetResponse = await env.ASSETS.fetch(new Request(rewritten, request));
    }
    if (request.method === 'GET' && !pathname.includes('.') && assetResponse.status === 200) {
      ctx.waitUntil(recordVisit(request, env));
    }

    const headers = new Headers(assetResponse.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      headers.set(k, v);
    }
    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};
