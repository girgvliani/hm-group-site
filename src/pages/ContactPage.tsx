import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import PageHeader from '../components/PageHeader'
import DotSpinner from '../components/DotSpinner'
import contactImg from '../assets/images/era-palace-street.jpg'
import Seo from '../components/Seo'
import { contact } from '../data/contact'
import { useContactPreview } from '../lib/previewState'
import { useLocale } from '../hooks/useLocale'

interface FormState {
  name: string
  email: string
  phone: string
  projectType: string
  location: string
  timeline: string
  message: string
}

const initialState: FormState = {
  name: '',
  email: '',
  phone: '',
  projectType: 'New Build',
  location: '',
  timeline: 'Not sure yet',
  message: '',
}

type Status = 'idle' | 'sending' | 'sent' | 'error'

export default function ContactPage() {
  const { t } = useTranslation()
  const locale = useLocale()
  const [form, setForm] = useState<FormState>(initialState)
  const [errorsState, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [statusState, setStatus] = useState<Status>('idle')
  // In the CMS Live Preview the editor can switch on the error and "sent"
  // states to see their texts; on the real site this is always null.
  const preview = useContactPreview()
  const status: Status = preview?.status ?? statusState
  const errors: Partial<Record<keyof FormState, string>> = preview
    ? Object.fromEntries(Object.entries(preview.errors).map(([field, key]) => [field, t(key as string)]))
    : errorsState
  // Honeypot: hidden from people, filled in by bots. The API drops those.
  const [company, setCompany] = useState('')

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function validate(): Partial<Record<keyof FormState, string>> {
    const nextErrors: Partial<Record<keyof FormState, string>> = {}
    if (!form.name.trim()) nextErrors.name = t('pages.contact.form.errors.name')
    if (!form.email.trim()) {
      nextErrors.email = t('pages.contact.form.errors.emailRequired')
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = t('pages.contact.form.errors.emailInvalid')
    }
    if (!form.message.trim()) nextErrors.message = t('pages.contact.form.errors.message')
    setErrors(nextErrors)
    return nextErrors
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (status === 'sending') return
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      // Without this the only feedback is text that may be off-screen.
      const firstInvalid = (['name', 'email', 'message'] as const).find((k) => nextErrors[k])
      if (firstInvalid) document.getElementById(firstInvalid)?.focus()
      return
    }

    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, locale, company }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null
      setStatus(res.ok && data?.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  const sending = status === 'sending'

  return (
    <>
      <Seo title={t('pages.contact.title')} description={t('pages.contact.description')} />
      <PageHeader
        eyebrow={t('pages.contact.eyebrow')}
        title={t('pages.contact.title')}
        description={t('pages.contact.description')}
      />

      <section className="bg-paper py-16">
        <Container className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          {status === 'sent' ? (
            <div className="flex flex-col justify-center bg-sent-bg p-10 text-sent-fg">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sent-fg">{t('pages.contact.sent.eyebrow')}</p>
              <h2 className="font-display mt-4 text-3xl font-medium text-sent-fg">
                {t('pages.contact.sent.title')}
              </h2>
              <p className="mt-4 text-sent-fg">
                {t('pages.contact.sent.body')}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="text-sm font-medium text-ink">
                    {t('pages.contact.form.name')}
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className={`mt-2 w-full border bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink ${errors.name ? 'border-2 border-error' : 'border-control'}`}
                  />
                  {errors.name ? (
                    <p id="name-error" role="alert" className="mt-2 text-xs font-semibold text-error">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="phone" className="text-sm font-medium text-ink">
                    {t('pages.contact.form.phone')}{' '}
                    <span className="text-mid">{t('common.optional')}</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    className="mt-2 w-full border border-control bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="text-sm font-medium text-ink">
                  {t('pages.contact.form.email')}
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className={`mt-2 w-full border bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink ${errors.email ? 'border-2 border-error' : 'border-control'}`}
                />
                {errors.email ? (
                    <p id="email-error" role="alert" className="mt-2 text-xs font-semibold text-error">
                      {errors.email}
                    </p>
                  ) : null}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="projectType" className="text-sm font-medium text-ink">
                    {t('pages.contact.form.projectType')}
                  </label>
                  <select
                    id="projectType"
                    value={form.projectType}
                    onChange={(e) => update('projectType', e.target.value)}
                    className="mt-2 w-full border border-control bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink"
                  >
                    <option value="New Build">{t('pages.contact.form.projectTypes.New Build')}</option>
                    <option value="Renovation">{t('pages.contact.form.projectTypes.Renovation')}</option>
                    <option value="Extension">{t('pages.contact.form.projectTypes.Extension')}</option>
                    <option value="Interior">{t('pages.contact.form.projectTypes.Interior')}</option>
                    <option value="Not sure yet">{t('pages.contact.form.projectTypes.Not sure yet')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="timeline" className="text-sm font-medium text-ink">
                    {t('pages.contact.form.timeline')}
                  </label>
                  <select
                    id="timeline"
                    value={form.timeline}
                    onChange={(e) => update('timeline', e.target.value)}
                    className="mt-2 w-full border border-control bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink"
                  >
                    <option value="Not sure yet">{t('pages.contact.form.timelines.Not sure yet')}</option>
                    <option value="Within 6 months">{t('pages.contact.form.timelines.Within 6 months')}</option>
                    <option value="6–12 months">{t('pages.contact.form.timelines.6–12 months')}</option>
                    <option value="12+ months">{t('pages.contact.form.timelines.12+ months')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="location" className="text-sm font-medium text-ink">
                  {t('pages.contact.form.location')}{' '}
                  <span className="text-mid">{t('common.optional')}</span>
                </label>
                <input
                  id="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  className="mt-2 w-full border border-control bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink"
                />
              </div>

              <div>
                <label htmlFor="message" className="text-sm font-medium text-ink">
                  {t('pages.contact.form.message')}
                </label>
                <textarea
                  id="message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => update('message', e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                  className={`mt-2 w-full resize-none border bg-white px-4 py-3 text-base text-ink placeholder:text-placeholder transition-colors focus:border-ink ${errors.message ? 'border-2 border-error' : 'border-control'}`}
                />
                {errors.message ? (
                    <p id="message-error" role="alert" className="mt-2 text-xs font-semibold text-error">
                      {errors.message}
                    </p>
                  ) : null}
              </div>

              {/* Honeypot: off-screen, out of the tab order, hidden from screen readers. */}
              <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              {status === 'error' ? (
                <p role="alert" className="border border-error bg-white px-4 py-3 text-sm text-error">
                  {t('pages.contact.form.errors.send', { email: contact.email })}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={sending}
                aria-busy={sending}
                className="flex w-fit items-center gap-3 rounded-full bg-accent px-8 py-4 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {sending ? t('pages.contact.form.sending') : t('pages.contact.form.send')}
                <DotSpinner size={16} />
              </button>
            </form>
          )}

          <div className="flex flex-col gap-8">
            <div className="aspect-[4/3] overflow-hidden rounded-sm">
              <img src={contactImg} alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>

            <dl className="grid grid-cols-1 gap-4 text-sm">
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
                <dt className="text-mid">{t('pages.contact.info.studio')}</dt>
                <dd className="font-medium text-ink">{t('common.footer.address')}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
                <dt className="text-mid">{t('pages.contact.info.email')}</dt>
                <dd className="font-medium text-ink">
                  <a href={contact.emailHref} className="underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-bronze hover:decoration-bronze">{contact.email}</a>
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
                <dt className="text-mid">{t('pages.contact.info.phone')}</dt>
                <dd className="font-medium text-ink">
                  <a href={contact.phoneHref} className="underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-bronze hover:decoration-bronze">{contact.phone}</a>
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </section>
    </>
  )
}
