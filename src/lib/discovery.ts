import 'server-only'
import type { CatalogItem } from '@/app/actions/catalog'
import { label, price, servicePath, visitPath } from './garments'
import { businessName, siteUrl, address, hours, phones, mapsUrl, contactEmail } from './site'
import { absolute, markdownPath, mainPages, pricesByGroup, servicePages } from './public-pages'
import { doorstep, homeVisit, delivery, bulkIntro, priceNote, extrasNote } from './service-guides'

// Only public business copy and active, anonymous catalogue data belong here.
// Links back to the ordinary pages preserve a stable source for each fact.
const summary =
  businessName +
  ' is a women’s tailoring boutique in Ashok Vihar Phase III Extension, Gurugram (Gurgaon), Haryana, India. It offers custom stitching, home measurements, fabric pickup and delivery in selected areas of Gurugram.'
const contact = [
  '- [Visit the boutique on Google Maps](' + mapsUrl + ') — ' + address,
  '- Open every day from ' + hours.replace(' – ', ' to ') + ' IST.',
  '- Phone ' + phones.join(' or ') + '.',
  '- Email ' + contactEmail,
].join('\n')
const booking =
  'Request a fitting on the [boutique website](' +
  absolute('/') +
  ') or call ' +
  phones.join(' or ') +
  '. The boutique confirms the visit, design, price and delivery date with the customer.'
const conditions = '[Booking terms and alterations](' + absolute('/terms-and-conditions') + ')'
const source = (path: string) => '[Source](' + absolute(path) + ')'
const lines = (...paragraphs: string[]) => paragraphs.join('\n\n')
const link = (path: string, title: string) =>
  '[' + title + '](' + absolute(markdownPath(path)) + ')'
const text = (name: string) =>
  label(name)
    .replace(/\s+/g, ' ')
    .replace(/[\\[\]<>*_`|]/g, '\\$&')

function priceList(items: CatalogItem[], level = '##') {
  return pricesByGroup(items)
    .map((g) =>
      lines(
        level + ' ' + g.name,
        g.items
          .map((item) => {
            const path = servicePath(item.name)
            const name = text(item.name)
            return (
              '- ' +
              (path ? '[' + name + '](' + absolute(path) + ')' : name) +
              ' from ' +
              price(item.basePrice)
            )
          })
          .join('\n'),
      ),
    )
    .join('\n\n')
}

function guideText(guide: typeof doorstep, hasGarment: boolean, level = '##') {
  const next = hasGarment ? homeVisit : delivery
  return lines(
    guide.intro,
    level + ' ' + (hasGarment ? 'Before your fitting' : 'Planning a visit'),
    guide.fit,
    level + ' ' + guide.question,
    guide.answer,
    level + ' ' + next.question,
    next.answer,
  )
}

export function llmsIndex(items: CatalogItem[]) {
  return (
    lines(
      '# ' + businessName,
      '> ' + summary,
      contact,
      'Prices are starting charges in Indian rupees. Each guide links to its public web page.',
      '## Boutique and booking',
      mainPages.map((p) => '- ' + link(p.path, p.title + ' — ' + p.summary)).join('\n'),
      '## Stitching guides',
      servicePages(items)
        .map((p) => '- ' + link(p.path, p.title + ' from ' + price(p.item.basePrice)))
        .join('\n'),
      '## Optional',
      [
        '- [Complete stitching guide](' + siteUrl + '/llms-full.txt)',
        '- ' + conditions,
        '- [Privacy policy](' + siteUrl + '/privacy-policy)',
        '- [XML sitemap](' + siteUrl + '/sitemap.xml)',
      ].join('\n'),
    ) + '\n'
  )
}

export function markdownPage(path: string, items: CatalogItem[]) {
  const page = mainPages.find((p) => p.path === path)
  if (page) {
    const detail =
      path === visitPath
        ? guideText(doorstep, false)
        : path === '/bulk-order'
          ? bulkIntro
          : path === '/'
            ? lines(
                summary,
                '## ' + homeVisit.question,
                homeVisit.answer,
                '[Stitching services](' +
                  siteUrl +
                  '/womens) · [Price list](' +
                  siteUrl +
                  '/rate-list) · [Home visits](' +
                  absolute(visitPath) +
                  ') · [Bulk orders](' +
                  siteUrl +
                  '/bulk-order)',
              )
            : lines(priceNote, priceList(items), extrasNote)
    return (
      lines(
        '# ' + page.title + (path === '/' ? '' : ' in Gurugram'),
        source(path),
        detail,
        '## ' + (path === '/bulk-order' ? 'Request a quote' : 'Contact and booking'),
        path === '/bulk-order'
          ? 'Use the [bulk enquiry form](' + absolute(path) + ') or email ' + contactEmail + '.'
          : booking,
        contact,
        conditions,
      ) + '\n'
    )
  }
  const p = servicePages(items).find((p) => p.path === path)
  if (!p) return null
  return (
    lines(
      '# ' + p.title + ' in Gurugram',
      source(path),
      businessName +
        ' offers ' +
        p.title.toLowerCase() +
        ' from ' +
        price(p.item.basePrice) +
        '. We confirm the final price after discussing your fabric, design and finishing.',
      guideText(p, true),
      '## Request a fitting',
      '[Enquire about ' + text(p.item.name) + '](' + absolute(path) + ') or call the boutique.',
      contact,
      conditions,
    ) + '\n'
  )
}

export function fullGuide(items: CatalogItem[]) {
  return (
    lines(
      '# ' + businessName,
      '> ' + summary,
      source('/'),
      contact,
      booking,
      '## Stitching prices in Gurugram',
      source('/rate-list'),
      priceNote,
      priceList(items, '###'),
      extrasNote,
      conditions,
      '## ' + doorstep.title,
      source(visitPath),
      guideText(doorstep, false, '###'),
      '## Bulk orders',
      source('/bulk-order'),
      bulkIntro,
      ...servicePages(items).map((p) =>
        lines(
          '## ' + p.title,
          source(p.path),
          'From ' + price(p.item.basePrice) + ' for ' + text(p.item.name) + '.',
          p.intro,
          p.fit,
          '### ' + p.question,
          p.answer,
        ),
      ),
    ) + '\n'
  )
}

export function textResponse(body: string, path?: string) {
  const links = ['<' + siteUrl + '/llms.txt>; rel="describedby"']
  if (path) links.push('<' + absolute(path) + '>; rel="canonical"')
  return new Response(body, {
    headers: {
      'Content-Type': (path ? 'text/markdown' : 'text/plain') + '; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      Link: links.join(', '),
    },
  })
}
