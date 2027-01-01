// Run against a production build with npm run start, then node --test tests/crawl.test.mjs.
// Set CRAWL_ORIGIN to check another local port or the published domain.
import { test } from 'node:test'
import assert from 'node:assert/strict'

const base = process.env.CRAWL_ORIGIN || 'http://localhost:3000'
const site = 'https://www.laadoboutique.in'
const read = async (path, type) => {
  const res = await fetch(base + path, { redirect: 'manual' })
  assert.equal(res.status, 200, path)
  assert.ok(
    res.headers.get('content-type')?.startsWith(type),
    path + ' ' + res.headers.get('content-type'),
  )
  return { body: await res.text(), headers: res.headers }
}
const xmlLocations = (xml, tag) =>
  [...xml.matchAll(new RegExp('<' + tag + '>([^<]+)</' + tag + '>', 'g'))].map((m) => m[1])
const excludePrivate =
  /\/(?:dashboard|admin|login|auth|cart|api|read|track)\b|client_cards|customer_phone|SUPABASE_SERVICE_ROLE_KEY/i

test('search crawlers can access public pages and find the canonical sitemap', async () => {
  const { body } = await read('/robots.txt', 'text/plain')
  assert.ok(body.includes('Sitemap: ' + site + '/sitemap.xml'))
  const agents = new Set()
  for (const group of body.split(/\r?\n\r?\n/)) {
    const names = [...group.matchAll(/^User-Agent: (\S+)$/gm)].map((m) => m[1])
    if (!names.length) continue
    for (const name of names) agents.add(name)
    // Every explicit group must preserve all of the wildcard exclusions.
    const rules = group.split(/\r?\n/).filter((line) => /^(Allow|Disallow):/.test(line))
    assert.deepEqual(rules, [
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /dashboard',
      'Disallow: /login',
      'Disallow: /cart',
      'Disallow: /auth/',
      'Disallow: /api/',
      'Disallow: /track?',
      'Disallow: /read/',
    ])
  }
  for (const name of [
    '*',
    'Googlebot',
    'Googlebot-Image',
    'Googlebot-Video',
    'bingbot',
    'DuckDuckBot',
    'BraveSearchBot',
    'Applebot',
    'YandexBot',
    'YandexImages',
    'Baiduspider',
    'Baiduspider-image',
    'Amzn-SearchBot',
    'YouBot',
    'OAI-SearchBot',
    'Claude-SearchBot',
    'PerplexityBot',
    'Google-Extended',
    'meta-externalagent',
    'ChatGPT-User',
    'Claude-User',
    'Perplexity-User',
    'meta-externalfetcher',
    'facebookexternalhit',
  ]) {
    assert.ok(agents.has(name), 'Missing robots.txt entry for ' + name)
  }
  const locked = await fetch(base + '/dashboard', { redirect: 'manual' })
  assert.equal(new URL(locked.headers.get('location'), base).pathname, '/login')
  for (const path of ['/login', '/track']) {
    const { body: html } = await read(path, 'text/html')
    assert.match(html, /<meta name="robots" content="noindex/)
  }
  assert.equal(
    (await fetch(base + '/stitching/unknown-garment.md', { redirect: 'manual' })).status,
    404,
  )
})

test('anonymous HTML, Markdown and public prices agree across every listed service', async (t) => {
  const { body: xml } = await read('/sitemap.xml', 'application/xml')
  const { body: index } = await read('/llms.txt', 'text/plain')
  const { body: full } = await read('/llms-full.txt', 'text/plain')
  for (const body of [xml, index, full]) assert.doesNotMatch(body, excludePrivate)
  assert.match(index, /^# Laado Fashion & Boutique\n\n> /)
  const links = xmlLocations(xml, 'loc')
  assert.equal(links.length, new Set(links).size)
  const images = xmlLocations(xml, 'image:loc')
  const guides = links.filter((url) => url.startsWith(site + '/stitching/'))
  assert.ok(guides.length > 0 && images.length >= guides.length)
  const docs = [...index.matchAll(/\]\((https:\/\/[^)]+\.md)\)/g)].map((m) => m[1])
  assert.equal(docs.length, guides.length + 5)
  const prices = new Map()
  const titles = new Set()
  for (let offset = 0; offset < links.length; offset += 4) {
    await Promise.all(
      links.slice(offset, offset + 4).map(async (url) => {
        const { pathname } = new URL(url)
        assert.equal(new URL(url).origin, site)
        const { body, headers } = await read(pathname, 'text/html')
        assert.doesNotMatch(headers.get('x-robots-tag') || '', /noindex/i)
        const html = body.replace(/<script\b[\s\S]*?<\/script>/gi, '')
        assert.doesNotMatch(html, /<meta name="robots" content="noindex/i)
        const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
        assert.equal(new URL(canonical).href, url)
        const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
        assert.ok(title && !titles.has(title), url)
        titles.add(title)
        assert.equal((html.match(/<h1\b/g) || []).length, 1, url)
        const schema = [
          ...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
        ].flatMap((m) => {
          const data = JSON.parse(m[1])
          return data['@graph'] || [data]
        })
        assert.ok(
          schema.some(
            (e) => e['@type'] === 'LocalBusiness' && e.name === 'Laado Fashion & Boutique',
          ),
        )
        if (['/', '/womens', '/rate-list'].includes(pathname)) {
          assert.doesNotMatch(html, /Loading stitching prices/)
          const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] || ''
          for (const guide of guides)
            assert.ok(
              main.includes('href="' + new URL(guide).pathname + '"'),
              guide + ' on ' + pathname,
            )
        }
        if (pathname === '/rate-list') {
          const offers = schema.find((e) => e['@type'] === 'OfferCatalog').itemListElement
          assert.equal((html.match(/<th scope="row"/g) || []).length, offers.length)
          for (const o of offers) prices.set(o.url, o.priceSpecification.minPrice)
        }
        if (['/privacy-policy', '/terms-and-conditions'].includes(pathname)) return
        const alternate = html.match(
          /<link rel="alternate" type="text\/markdown" href="([^"]+)"/,
        )?.[1]
        assert.ok(docs.includes(alternate), pathname)
        assert.match(html, /rel="describedby"[^>]*href="\/llms.txt"/)
        const { body: md, headers: mdHeaders } = await read(
          new URL(alternate).pathname,
          'text/markdown',
        )
        assert.doesNotMatch(md, excludePrivate)
        assert.ok(md.includes('(' + url + ')'), url)
        assert.ok(mdHeaders.get('link')?.includes('<' + url + '>; rel="canonical"'), url)
        if (!guides.includes(url)) return
        const service = schema.find((e) => e['@type'] === 'Service')
        const cost = service.offers.priceSpecification.minPrice
        assert.equal(service.provider['@id'], site)
        assert.ok(images.includes(service.image))
        assert.ok(cost > 0)
        assert.ok(html.includes('<data value="' + cost + '">'))
        const amount = '₹' + cost.toLocaleString('en-IN')
        assert.ok(md.includes(amount) && index.includes(' from ' + amount + '](' + alternate + ')'))
        assert.ok(full.includes('(' + url + ')\n\nFrom ' + amount))
        assert.equal(prices.get(url), cost)
      }),
    )
  }
  t.diagnostic(
    links.length +
      ' HTML pages, ' +
      docs.length +
      ' Markdown pages, ' +
      images.length +
      ' image entries, ' +
      guides.length +
      ' prices',
  )
})
