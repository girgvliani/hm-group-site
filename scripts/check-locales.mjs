/**
 * Locale parity check: every user-facing string must exist in both languages.
 *
 *   npm run check:locales
 *
 * Reports keys missing from either file, empty values, and Georgian values that
 * are byte-identical to the English (usually a forgotten translation). A short
 * allowlist covers the handful that are meant to match, like the brand name.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (n) => JSON.parse(readFileSync(join(root, 'src/locales', n + '.json'), 'utf8'))

const en = read('en')
const ka = read('ka')

/** Flatten to dotted keys; arrays are compared by index. */
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (Array.isArray(v)) v.forEach((item, i) => (out[`${key}.${i}`] = item))
    else if (v && typeof v === 'object') flatten(v, key, out)
    else out[key] = v
  }
  return out
}

const flatEn = flatten(en)
const flatKa = flatten(ka)

// Identical in both languages on purpose.
const SAME_BY_DESIGN = new Set([
  'common.brand',
  'common.language.en',
  'common.language.ka',
  'catalogue.categories.pvc', // contains the Latin abbreviation
  'common.dateFormat', // a format string: placeholders only, no words
])

const missingInKa = Object.keys(flatEn).filter((k) => !(k in flatKa))
const missingInEn = Object.keys(flatKa).filter((k) => !(k in flatEn))
const emptyEn = Object.entries(flatEn).filter(([, v]) => String(v).trim() === '').map(([k]) => k)
const emptyKa = Object.entries(flatKa).filter(([, v]) => String(v).trim() === '').map(([k]) => k)
const untranslated = Object.keys(flatEn).filter(
  (k) =>
    k in flatKa &&
    !SAME_BY_DESIGN.has(k) &&
    String(flatEn[k]).trim() !== '' &&
    String(flatEn[k]) === String(flatKa[k]),
)
// Georgian values with no Georgian characters at all
const notGeorgian = Object.entries(flatKa).filter(
  ([k, v]) =>
    !SAME_BY_DESIGN.has(k) &&
    String(v).trim() !== '' &&
    !/[Ⴀ-ჿ]/.test(String(v)) &&
    /[A-Za-z]{3,}/.test(String(v)),
).map(([k]) => k)

const report = (label, list) => {
  if (!list.length) return 0
  console.log(`\n${label} (${list.length}):`)
  list.slice(0, 25).forEach((k) => console.log('   ' + k))
  if (list.length > 25) console.log(`   … and ${list.length - 25} more`)
  return list.length
}

console.log(`en: ${Object.keys(flatEn).length} strings   ka: ${Object.keys(flatKa).length} strings`)

let problems = 0
problems += report('Missing from ka.json', missingInKa)
problems += report('Missing from en.json', missingInEn)
problems += report('Empty in en.json', emptyEn)
problems += report('Empty in ka.json', emptyKa)
problems += report('Identical in both languages (likely untranslated)', untranslated)
problems += report('No Georgian characters in the Georgian value', notGeorgian)

if (problems === 0) {
  console.log('\nPASS — every string exists in both languages, none empty, none left in English.')
} else {
  console.log(`\nFAIL — ${problems} problem(s).`)
  process.exitCode = 1
}
