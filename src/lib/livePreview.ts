import en from '../locales/en.json'
import ka from '../locales/ka.json'
import { apply, CMS_URL, fetchTexts } from './cmsTexts'
import { fetchCatalogue, getCatalogue, setCatalogue, type CmsProduct } from './cmsCatalogue'
import i18n from '../i18n'
import { setContactPreview, type ContactPreview } from './previewState'

/**
 * Live Preview: the CMS shows this site in a frame next to the editor and
 * posts the form's current values on every keystroke. Only active inside that
 * frame, and only for messages from the CMS's own origin.
 *
 * Texts arrive as the CMS's field names (camelCase of the text's path, e.g.
 * home.hero.headline -> homeHeroHeadline); they are mapped back to paths here
 * with the same rule the CMS uses (hm-cms/src/content/textModel.ts).
 */
type Json = { [key: string]: unknown }
const BUILT_IN: Record<'en' | 'ka', Json> = { en, ka }

function fieldName(path: string[]): string {
  const words = path.flatMap((part) => part.split(/[^A-Za-z0-9]+/).filter(Boolean))
  const name = words
    .map((word, i) => (i === 0 ? word.charAt(0).toLowerCase() + word.slice(1) : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('')
  return /^[0-9]/.test(name) ? `n${name}` : name
}

/** field name -> path, and which paths are arrays, from the built-in English texts. */
const PATHS = new Map<string, string[]>()
const ARRAYS = new Set<string>()
;(function walk(node: unknown, path: string[]) {
  if (typeof node === 'string') {
    PATHS.set(fieldName(path), path)
    return
  }
  if (Array.isArray(node)) ARRAYS.add(path.join('.'))
  if (node && typeof node === 'object') Object.entries(node).forEach(([key, value]) => walk(value, [...path, key]))
})(en, [])

function getAt(obj: unknown, path: string[]): unknown {
  return path.reduce<unknown>((cur, key) => (cur && typeof cur === 'object' ? (cur as Json)[key] : undefined), obj)
}

function setAt(obj: Json, path: string[], value: string) {
  let cur = obj
  path.slice(0, -1).forEach((key, i) => {
    if (typeof cur[key] !== 'object' || cur[key] === null) cur[key] = ARRAYS.has(path.slice(0, i + 1).join('.')) ? [] : {}
    cur = cur[key] as Json
  })
  cur[path[path.length - 1]] = value
}

function previewTexts(locale: 'en' | 'ka', data: Json) {
  const bundle: Json = {}
  for (const [name, value] of Object.entries(data)) {
    const path = PATHS.get(name)
    if (!path) continue
    // A cleared field shows the built-in text, as it will after saving.
    const text = typeof value === 'string' && value.trim() !== '' ? value : getAt(BUILT_IN[locale], path)
    if (typeof text === 'string') setAt(bundle, path, text)
  }
  apply({ [locale]: bundle })
}

const idOf = (value: unknown) => (value && typeof value === 'object' ? (value as { id?: unknown }).id : value) as number | string | undefined

const mediaCache = new Map<string, CmsProduct['image']>()
async function mediaFor(value: unknown): Promise<CmsProduct['image'] | undefined> {
  if (value === null || value === undefined || value === '') return null
  const id = idOf(value)
  if (id === undefined) return undefined
  const key = String(id)
  if (!mediaCache.has(key)) {
    const res = await fetch(`${CMS_URL}/api/media/${encodeURIComponent(key)}?depth=0`, { credentials: 'omit' })
    if (!res.ok) return undefined
    const doc = (await res.json()) as { url?: string; width?: number; height?: number; sizes?: { card?: { url?: string } } }
    const abs = (url?: string) => (url ? (/^https?:/.test(url) ? url : `${CMS_URL}${url}`) : undefined)
    mediaCache.set(key, doc.url ? { full: abs(doc.url), card: abs(doc.sizes?.card?.url) ?? abs(doc.url), width: doc.width, height: doc.height } : null)
  }
  return mediaCache.get(key)
}

async function previewProduct(locale: 'en' | 'ka', data: Json) {
  const catalogue = getCatalogue()
  if (!catalogue || data.id === undefined) return
  const category = catalogue.categories.find((c) => String(c.id) === String(idOf(data.category)))
  const existing = catalogue.products.find((p) => String(p.id) === String(data.id))
  const image = await mediaFor(data.image)
  const next: CmsProduct = {
    id: data.id as number | string,
    category: category?.slug ?? existing?.category ?? '',
    title: { ...existing?.title, [locale]: typeof data.title === 'string' ? data.title : '' },
    description: { ...existing?.description, [locale]: typeof data.description === 'string' ? data.description : '' },
    fit: data.fit === 'contain' ? 'contain' : 'cover',
    image: image === undefined ? (existing?.image ?? null) : image,
  }
  const hidden = data.visible === false
  const products = existing
    ? catalogue.products.flatMap((p) => (p === existing ? (hidden ? [] : [next]) : [p]))
    : hidden
      ? catalogue.products
      : [...catalogue.products, next]
  setCatalogue({ ...catalogue, products })
  // First update for this product: bring its card into view.
  if (lastProduct !== String(data.id)) {
    lastProduct = String(data.id)
    const id = CSS.escape(lastProduct)
    setTimeout(() => highlight(document.querySelector(`[data-product-id="${id}"]`)), 300)
  }
}
let lastProduct: string | undefined

function previewCategory(locale: 'en' | 'ka', data: Json) {
  const catalogue = getCatalogue()
  if (!catalogue || data.id === undefined) return
  const existing = catalogue.categories.find((c) => String(c.id) === String(data.id))
  if (!existing) return
  const slug = typeof data.slug === 'string' && data.slug ? data.slug : existing.slug
  const categories = catalogue.categories.map((c) =>
    c === existing ? { ...c, slug, name: { ...c.name, [locale]: typeof data.name === 'string' ? data.name : '' } } : c,
  )
  const products = catalogue.products.map((p) => (p.category === existing.slug ? { ...p, category: slug } : p))
  setCatalogue({ categories, products })
}

export function startLivePreview() {
  if (!CMS_URL || window.parent === window) return
  const origin = new URL(CMS_URL).origin

  window.addEventListener('message', (event) => {
    if (event.origin !== origin) return
    const message = event.data as { type?: string; data?: Json; globalSlug?: string; collectionSlug?: string; locale?: string }
    if (!message || typeof message !== 'object') return
    // Saved in the CMS: reload the saved state.
    if (message.type === 'payload-document-event') {
      void fetchTexts().catch(() => {})
      void fetchCatalogue().catch(() => {})
      return
    }
    if (message.type === 'hm-preview-focus') {
      const focus = message as { field?: unknown; collection?: unknown; id?: unknown }
      if (typeof focus.field === 'string') {
        followField(focus.field, typeof focus.collection === 'string' ? focus.collection : undefined, focus.id === undefined ? undefined : String(focus.id))
      }
      return
    }
    if (message.type !== 'payload-live-preview' || !message.data) return
    const locale = message.locale === 'en' ? 'en' : 'ka'
    if (message.globalSlug?.startsWith('texts-')) previewTexts(locale, message.data)
    else if (message.collectionSlug === 'products') void previewProduct(locale, message.data)
    else if (message.collectionSlug === 'categories') previewCategory(locale, message.data)
  })

  // Tell the CMS the page is ready to receive updates.
  window.parent.postMessage({ type: 'payload-live-preview', ready: true }, origin)
}

// ---------------------------------------------------------------------------
// Follow the field being edited: the CMS posts { type: 'hm-preview-focus',
// field } when the editor clicks into a field (hm-cms PreviewFollow). The
// preview then opens the page where that text appears, switches on the state
// it belongs to (form errors, "message sent"), and scrolls to it.
// ---------------------------------------------------------------------------

const FIRST_PROJECT = Object.keys((en as { content: { projects: Json } }).content.projects)[0]

/** Website page (without the language) for a text path; undefined = any page shows it. */
function pageFor(dotted: string): string | undefined {
  const project = /^content\.projects\.([^.]+)\./.exec(dotted)
  if (project) return `/projects/${project[1]}`
  if (/^(pages\.projectDetail|pages\.projects\.categories|common\.months|common\.dateFormat)/.test(dotted)) {
    return `/projects/${FIRST_PROJECT}`
  }
  if (dotted.startsWith('common.notFound.')) return '/page-not-found'
  if (dotted.startsWith('pages.contact.')) return '/contact'
  if (dotted.startsWith('pages.catalogue.')) return '/categories'
  if (/^pages\.(projects|projectsList)\./.test(dotted)) return '/projects'
  if (dotted.startsWith('pages.studio.')) return '/studio'
  if (/^(home|sections|content\.expertise)\./.test(dotted)) return '/'
  return undefined // header, footer and other shared texts
}

/** Form state that shows the text, for texts that only appear after an action. */
function contactStateFor(dotted: string): ContactPreview | null {
  const errors = 'pages.contact.form.errors.'
  if (dotted.startsWith('pages.contact.sent.')) return { status: 'sent', errors: {} }
  if (dotted === errors + 'send') return { status: 'error', errors: {} }
  if (dotted === 'pages.contact.form.sending') return { status: 'sending', errors: {} }
  if (dotted.startsWith(errors)) {
    return {
      status: 'idle',
      errors: {
        name: errors + 'name',
        email: errors + (dotted.endsWith('emailInvalid') ? 'emailInvalid' : 'emailRequired'),
        message: errors + 'message',
      },
    }
  }
  return null
}

function navigate(page: string) {
  const lng = i18n.language === 'en' ? 'en' : 'ka'
  const target = page === '/' ? `/${lng}` : `/${lng}${page}`
  if (window.location.pathname.replace(/\/$/, '') === target) return false
  window.history.pushState(null, '', target)
  // React Router listens for popstate; pushState alone does not fire it.
  window.dispatchEvent(new PopStateEvent('popstate'))
  return true
}

let highlighted: HTMLElement | null = null
function highlight(el: Element | null) {
  if (!(el instanceof HTMLElement)) return
  el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  if (highlighted) highlighted.style.outline = ''
  highlighted = el
  el.style.outline = '3px solid #f19100'
  el.style.outlineOffset = '4px'
  setTimeout(() => {
    if (highlighted === el) el.style.outline = ''
  }, 2500)
}

/**
 * The visible element showing the text being edited: the innermost elements
 * containing it, preferring the page content over the header and footer
 * (the contact page title is also a menu link), then the closest match.
 */
function findText(text: string): HTMLElement | null {
  const needle = text.split('{{')[0].replace(/\s+/g, ' ').trim().slice(0, 40)
  if (needle.length < 2) return null
  const textOf = (el: Element) =>
    (el.textContent || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').replace(/\s+/g, ' ')
  const matches: HTMLElement[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node as HTMLElement
    if (!el.offsetParent || !textOf(el).includes(needle)) continue
    matches.push(el)
  }
  const innermost = matches.filter((el) => !matches.some((other) => other !== el && el.contains(other)))
  const score = (el: HTMLElement) => (el.closest('header, footer, nav') ? 1e6 : 0) + textOf(el).length
  return innermost.sort((a, b) => score(a) - score(b))[0] ?? null
}

function followField(field: string, collection?: string, id?: string) {
  // A product's fields: show the catalogue and point at its card.
  if (collection === 'products' && id) {
    setContactPreview(null)
    lastProduct = id
    const moved = navigate('/categories')
    setTimeout(() => highlight(document.querySelector(`[data-product-id="${CSS.escape(id)}"]`)), moved ? 450 : 60)
    return
  }
  // A category's fields: open that category's page.
  if (collection === 'categories' && id) {
    setContactPreview(null)
    const slug = getCatalogue()?.categories.find((c) => String(c.id) === id)?.slug
    if (slug) navigate(`/categories/${slug}`)
    return
  }
  const path = PATHS.get(field)
  if (!path) return
  const dotted = path.join('.')
  setContactPreview(contactStateFor(dotted))
  const page = pageFor(dotted)
  const moved = page !== undefined && navigate(page)
  const text = i18n.t(dotted)
  // Give the new page a moment to render before looking for the text.
  setTimeout(() => highlight(findText(typeof text === 'string' ? text : '')), moved ? 450 : 60)
}
