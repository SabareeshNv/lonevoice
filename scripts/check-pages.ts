/**
 * Checks every built page at the five layout widths and saves a full-page screenshot of each.
 *
 *   npm run build && npm run test:pages
 *   npm run test:pages -- --compare test-results/before   (lists screenshots that changed)
 *
 * For each page and width it checks that:
 *   - nothing sticks out sideways (no horizontal scrolling),
 *   - there is exactly one <h1>,
 *   - every image has an alt attribute (empty is fine for decoration),
 *   - every link and button can be tapped in a 44 px square around its centre
 *     (links inside running text are exempt).
 *
 * Screenshots go to test-results/shots/<width>/. Needs a Chromium browser for Playwright:
 * on a new computer run `npx playwright-core install chromium` once.
 */
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative } from 'node:path';
import { chromium } from 'playwright-core';

const DIST = 'dist';
const OUT = 'test-results/shots';
const WIDTHS = [390, 640, 768, 1024, 1440];
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
};

const compareIndex = process.argv.indexOf('--compare');
const compareDir = compareIndex > -1 ? process.argv[compareIndex + 1] : undefined;

if (!existsSync(DIST)) {
  console.error('No dist folder: run `npm run build` first.');
  process.exit(1);
}

// Every page in dist (index.html files), plus the 404 page. Pagefind's own files are skipped.
function findPages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'pagefind' || name === '_astro' ? [] : findPages(path);
    return name === 'index.html' ? ['/' + relative(DIST, dir).replaceAll('\\', '/') + '/'] : [];
  });
}
const pages = [...findPages(DIST).map((p) => p.replace(/^\/+/, '/').replace(/\/+$/, '/')), '/404.html'].sort();

// A tiny static server for dist, like Cloudflare Pages: folders serve their index.html.
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let file = join(DIST, decodeURIComponent(url.pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/html' });
    res.end(readFileSync(join(DIST, '404.html')));
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise<void>((resolve) => server.listen(0, resolve));
const address = server.address();
const base = `http://localhost:${typeof address === 'object' && address ? address.port : 0}`;

const problems: string[] = [];
const changed: string[] = [];
const browser = await chromium.launch();

for (const width of WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  mkdirSync(join(OUT, String(width)), { recursive: true });

  for (const path of pages) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    // Scroll through once so lazy pictures load before the screenshot.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(150);

    // The screenshot first: the tap-target probes below scroll things into view.
    const name = (path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replaceAll('/', '_')) + '.png';
    const file = join(OUT, String(width), name);
    await page.screenshot({ path: file, fullPage: true });
    if (compareDir) {
      const before = join(compareDir, String(width), name);
      if (!existsSync(before) || !readFileSync(before).equals(readFileSync(file))) changed.push(`${width}/${name}`);
    }

    const found = await page.evaluate(() => {
      const issues: string[] = [];
      const root = document.documentElement;
      if (root.scrollWidth > root.clientWidth)
        issues.push(`sticks out sideways by ${root.scrollWidth - root.clientWidth}px`);
      const h1s = document.querySelectorAll('h1').length;
      if (h1s !== 1) issues.push(`${h1s} <h1> elements`);
      document
        .querySelectorAll('img:not([alt])')
        .forEach((img) => issues.push(`image without alt: ${img.getAttribute('src')}`));
      return issues;
    });

    // Tap targets: probe the four points 21 px from the centre; each must land on the element.
    const handles = await page.$$('a[href], button');
    for (const handle of handles) {
      const result = await handle.evaluate((el) => {
        const style = getComputedStyle(el);
        if (style.visibility === 'hidden' || el.closest('[aria-hidden="true"], [hidden]')) return null;
        if (el.closest('.prose') && el.closest('p, li, td, figcaption, blockquote')) return null; // running text
        el.scrollIntoView({ block: 'center', inline: 'nearest' });
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.right < 0 || r.left > innerWidth) return null;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const points: [number, number][] = [
          [cx - 21, cy],
          [cx + 21, cy],
          [cx, cy - 21],
          [cx, cy + 21],
        ];
        const misses = points.filter(([x, y]) => {
          if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) return false;
          const hit = document.elementFromPoint(x, y);
          if (!hit) return true;
          if (hit === el || el.contains(hit)) return false;
          // A tap that lands on another link to the same address (a title over its cover) still works.
          const link = hit.closest('a');
          return !(el instanceof HTMLAnchorElement && link?.href === el.href);
        });
        if (!misses.length) return null;
        const label = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
        return `small tap target: <${el.tagName.toLowerCase()}> "${label}" (${Math.round(r.width)}×${Math.round(r.height)})`;
      });
      if (result) found.push(result);
    }

    for (const issue of new Set(found)) problems.push(`${width}px ${path}: ${issue}`);
  }
  await page.close();
}

await browser.close();
server.close();

console.log(`Checked ${pages.length} pages at ${WIDTHS.join(', ')} px. Screenshots: ${OUT}/`);
if (compareDir)
  console.log(changed.length ? `Changed screenshots:\n  ${changed.join('\n  ')}` : 'No screenshot changed.');
if (problems.length) {
  console.log(`\n${problems.length} problems:\n  ${problems.join('\n  ')}`);
  process.exitCode = 1;
} else {
  console.log('No problems found.');
}
