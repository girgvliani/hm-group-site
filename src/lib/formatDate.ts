import type { TFunction } from 'i18next'

/**
 * Formats a date from the locale files rather than via Intl.
 *
 * Intl is the obvious choice, but it depends on the browser shipping ICU data
 * for the locale — and where it doesn't, it silently falls back to English
 * rather than failing. Georgian dates came out as "Jun 12, 2026" that way.
 * Reading month names from the translations makes the output identical
 * everywhere, and lets the client adjust the wording.
 */
export function formatDate(iso: string, t: TFunction, style: 'short' | 'long' = 'short'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso

  const months = t(`common.months.${style}`, { returnObjects: true }) as unknown
  const month = Array.isArray(months) ? String(months[date.getMonth()]) : String(date.getMonth() + 1)

  return t('common.dateFormat', {
    day: date.getDate(),
    month,
    year: date.getFullYear(),
  })
}
