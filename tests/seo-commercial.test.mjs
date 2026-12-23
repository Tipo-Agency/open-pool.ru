import assert from 'node:assert/strict';
import test from 'node:test';
const { default: worker } = await import('../dist/server/index.js');
const env = { ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } };
const ctx = { waitUntil() {}, passThroughOnException() {} };
const render = path => worker.fetch(new Request(`https://open-pool.ru${path}`), env, ctx);
const decode = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"');
const pages = ['/', '/ceny', '/uslugi', '/o-basseyne', ...['razovoe-poseshchenie', 'abonementy', 'akvaaerobika', 'obuchenie-plavaniyu-vzroslyh', 'plavanie-dlya-detey', 'banya-i-sauna', 'svobodnoe-plavanie'].map(slug => `/uslugi/${slug}`)];

test('commercial pages keep search titles and descriptions inside the limits', async () => {
  for (const path of pages) {
    const html = await (await render(path)).text();
    const title = decode(html.match(/<title>(.*?)<\/title>/)[1]);
    const description = decode(html.match(/<meta name="description" content="(.*?)"/)[1]);
    assert.match(title, /Хабаровск/, path);
    assert.ok(title.length <= 60, `${path} title ${title.length}`);
    if (path !== '/uslugi' && path !== '/o-basseyne') assert.ok(description.length >= 110 && description.length <= 185, `${path} description ${description.length}`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, path);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
  }
});
test('home names the pool and the city in H1 and links every service', async () => {
  const html = await (await render('/')).text();
  assert.match(html.match(/<h1[\s\S]*?<\/h1>/)[0], /Открытый бассейн в Хабаровске/);
  for (const path of pages.slice(4)) assert.ok(html.includes(`href="${path}"`), path);
});
test('all internal links on commercial pages resolve', async () => {
  const links = new Set();
  for (const path of pages) for (const [, href] of (await (await render(path)).text()).matchAll(/href="(\/[^"?#.]*)["?#]/g)) links.add(href);
  for (const href of links) assert.equal((await render(href)).status, 200, href);
});
