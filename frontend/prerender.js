/**
 * Static pre-renderer (runs after `vite build` + the SSR build).
 *
 * For each static route it renders the React app to HTML with the route's
 * <head> tags and writes a flat file into dist/ (properties.html, insights.html…),
 * which .htaccess serves for /properties, /insights, etc. It also writes
 * dist/app-shell.html — the empty shell used for dynamic routes and by
 * seo-bridge.php, which fills it with server-rendered content for crawlers.
 *
 * Static mode (VITE_STATIC=true, GitHub Pages): every property and article page is
 * pre-rendered too, as folder/index.html, plus 404.html, sitemap.xml, robots.txt
 * and .nojekyll, because there is no PHP on the host.
 *
 * Data: set PRERENDER_API_URL (e.g. https://www.solapsignature.com/api) to bake in
 * the live portfolio. Without it, the sample seed in src/data/seed.js is used.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const STATIC = process.env.VITE_STATIC === 'true';
const ALLOW_INDEXING = process.env.VITE_ALLOW_INDEXING === 'true';
const SITE_URL = (process.env.VITE_SITE_URL || 'https://www.solapsignature.com').replace(/\/$/, '');
const { render, PRERENDER_ROUTES, SEED } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

async function loadData() {
  const api = process.env.PRERENDER_API_URL?.replace(/\/$/, '');
  const stripContent = (list) => list.map(({ content, ...rest }) => rest); // eslint-disable-line no-unused-vars

  if (api) {
    const get = async (file) => {
      const res = await fetch(`${api}/${file}`, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
      return (await res.json()).data;
    };
    const [properties, insights, settings, inspectionDays] = await Promise.all([
      get('properties.php?limit=200'),
      get('insights.php?limit=100'),
      get('settings.php'),
      get('inspection-days.php').catch(() => []),
    ]);
    console.log(`prerender: live data from ${api} (${properties.length} properties, ${insights.length} insights)`);
    return { properties, insights: stripContent(insights), settings, inspectionDays };
  }

  if (STATIC) {
    console.log('prerender: static (GitHub Pages) mode, using bundled sample data');
    return { properties: SEED.properties, insights: SEED.insights, milestones: SEED.milestones, inspectionDays: SEED.inspectionDays, settings: SEED.settings };
  }
  console.warn(
    '\n⚠  prerender: PRERENDER_API_URL not set, using SAMPLE seed data from src/data/seed.js.\n' +
      '   Run `PRERENDER_API_URL=https://your-domain/api npm run build` once your API is live.\n'
  );
  return { properties: SEED.properties, insights: stripContent(SEED.insights), inspectionDays: SEED.inspectionDays, settings: SEED.settings };
}

// U+2028/2029 are valid in JS string literals since ES2019; only '<' needs escaping inside <script>.
const serialize = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const data = await loadData();

const routes = [...PRERENDER_ROUTES];
if (STATIC) {
  // Folder-style files (properties/index.html, properties/<slug>/index.html) so GitHub Pages
  // serves every clean URL directly.
  for (const r of routes) r.file = r.path === '/' ? 'index.html' : `${r.path.slice(1)}/index.html`;
  for (const p of data.properties) routes.push({ path: `/properties/${p.slug}`, file: `properties/${p.slug}/index.html` });
  for (const a of data.insights) routes.push({ path: `/insights/${a.slug}`, file: `insights/${a.slug}/index.html` });
  routes.push({ path: '/__not-found__', file: '404.html', notFound: true });
}

for (const route of routes) {
  const { html, head } = render(route.path, data);
  const page = template
    .replace('<!--app-head-->', head)
    .replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="true">${html}</div>`)
    .replace('<!--app-data-->', `<script>window.__INITIAL_DATA__=${serialize(data)}</script>`);
  const out = path.join(dist, route.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // 404.html is served for any unknown URL, so it must render on the client, not hydrate.
  fs.writeFileSync(out, route.notFound ? page.replace(' data-prerendered="true"', '') : page);
  console.log(`prerender: ${route.path.padEnd(24)} → dist/${route.file} (${(page.length / 1024).toFixed(1)} kB)`);
}

// App shell for dynamic routes. Default head tags sit between the SEO markers so
// seo-bridge.php can swap them for page-specific ones.
const defaultHead = [
  '<title>Solap Signature | Verified Luxury Real Estate in Abuja &amp; Lagos</title>',
  '<meta name="description" content="Verified luxury homes and land in Abuja and Lagos with title documents open for inspection, payment plans and live construction updates.">',
].join('\n');
const shell = template
  .replace('<!--app-head-->', defaultHead)
  .replace('<div id="root"><!--app-html--></div>', '<div id="root"></div>')
  .replace('<!--app-data-->', '');
fs.writeFileSync(path.join(dist, 'app-shell.html'), shell);
console.log('prerender: app shell              → dist/app-shell.html');

if (STATIC) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes.filter((r) => !r.notFound && r.path !== '/compare').map((r) => `${SITE_URL}${r.path === '/' ? '/' : r.path + '/'}`);
  fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
      '\n</urlset>\n'
  );
  fs.writeFileSync(
    path.join(dist, 'robots.txt'),
    ALLOW_INDEXING
      ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
      : '# Preview site with sample listings: kept out of search engines.\nUser-agent: *\nDisallow: /\n'
  );
  fs.writeFileSync(path.join(dist, '.nojekyll'), '');
  fs.rmSync(path.join(dist, 'app-shell.html'), { force: true });
  console.log(`prerender: ${routes.length} pages, sitemap.xml, robots.txt (${ALLOW_INDEXING ? 'indexable' : 'noindex'})`);
}

if (!STATIC) {
  // cPanel: sitemap.xml is generated live by sitemap.php.
  fs.writeFileSync(
    path.join(dist, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /app-shell.html\nDisallow: /compare\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );
}

fs.rmSync(ssrDir, { recursive: true, force: true });
