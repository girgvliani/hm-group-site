/**
 * Regenerates public/sitemap.xml from the content in src/data/.
 *
 * Run it whenever routes, projects or journal posts change:
 *   npm run sitemap
 *
 * Emits every route once per locale, with hreflang alternates linking the
 * two together plus an x-default pointing at the default locale.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const SITE_URL = 'https://hm-group.ge'
const LANGUAGES = ['en', 'ka']
const DEFAULT_LANGUAGE = 'en'

const slugsIn = (file) =>
  [...readFileSync(join(root, 'src/data', file), 'utf8').matchAll(/slug:\s*'([^']+)'/g)].map(
    (m) => m[1],
  )

// Product categories only; projects have their own section (/projects).
const CATEGORIES = ['pvc', 'aluminium', 'accessories']

const paths = [
  '',
  '/categories',
  ...CATEGORIES.map((c) => `/categories/${c}`),
  '/projects',
  ...slugsIn('projects.ts').map((s) => `/projects/${s}`),
  '/studio',
  '/contact',
]

const lastmod = new Date().toISOString().slice(0, 10)
const href = (lng, path) => `${SITE_URL}/${lng}${path}`

const body = paths
  .flatMap((path) =>
    LANGUAGES.map((lng) =>
      [
        '  <url>',
        `    <loc>${href(lng, path)}</loc>`,
        ...LANGUAGES.map(
          (alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${href(alt, path)}"/>`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${href(DEFAULT_LANGUAGE, path)}"/>`,
        `    <lastmod>${lastmod}</lastmod>`,
        '  </url>',
      ].join('\n'),
    ),
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`

writeFileSync(join(root, 'public/sitemap.xml'), xml)
console.log(`sitemap.xml: ${paths.length} paths x ${LANGUAGES.length} locales = ${paths.length * LANGUAGES.length} urls`)
