/// <reference types="node" />
/**
 * Contact form endpoint — a Vercel serverless function (Node.js runtime, Web
 * Request/Response signature). POST /api/contact
 *
 * Delivers the submission to HM Group's inbox through Resend's REST API.
 *
 * Environment variables (set in the Vercel project; see .env.example):
 *   RESEND_API_KEY  required — from https://resend.com/api-keys
 *   CONTACT_TO      where enquiries land; defaults to Hmgroup888@mail.ru
 *   CONTACT_FROM    the sender; must be on a domain verified in Resend,
 *                   defaults to "HM Group <website@hm-group.ge>"
 *
 * The visitor's own address goes in Reply-To, so replying from the inbox goes
 * straight back to them.
 */

const DEFAULT_TO = 'Hmgroup888@mail.ru'
const DEFAULT_FROM = 'HM Group <website@hm-group.ge>'
const RESEND_URL = 'https://api.resend.com/emails'

interface Submission {
  name: string
  email: string
  phone: string
  projectType: string
  location: string
  timeline: string
  message: string
  locale: string
  /** Honeypot. Real visitors never see this field, so anything in it is a bot. */
  company?: string
}

const LIMITS: Record<keyof Omit<Submission, 'company'>, number> = {
  name: 200,
  email: 320,
  phone: 60,
  projectType: 60,
  location: 300,
  timeline: 60,
  message: 5000,
  locale: 5,
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

/** Pull the known fields out of an untrusted body, trimmed and length-capped. */
function readSubmission(raw: unknown): Submission | null {
  if (!raw || typeof raw !== 'object') return null
  const src = raw as Record<string, unknown>
  const out: Record<string, string> = {}
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    const v = src[key]
    const s = typeof v === 'string' ? v.trim() : ''
    if (s.length > LIMITS[key]) return null
    out[key] = s
  }
  const company = typeof src.company === 'string' ? src.company : ''
  return { ...(out as unknown as Omit<Submission, 'company'>), company }
}

function validate(s: Submission): string | null {
  if (!s.name) return 'name'
  if (!s.email || !/^\S+@\S+\.\S+$/.test(s.email)) return 'email'
  if (!s.message) return 'message'
  // Header injection: none of these may contain line breaks.
  if (/[\r\n]/.test(s.name + s.email + s.phone + s.location)) return 'name'
  return null
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildEmail(s: Submission) {
  const rows: [string, string][] = [
    ['Name', s.name],
    ['Email', s.email],
    ['Phone', s.phone || '—'],
    ['Project type', s.projectType || '—'],
    ['Timeline', s.timeline || '—'],
    ['Site location', s.location || '—'],
    ['Language', s.locale || '—'],
  ]
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nMessage:\n${s.message}\n`
  const html =
    `<table cellpadding="6" style="font-family:sans-serif;font-size:14px;border-collapse:collapse">` +
    rows
      .map(
        ([k, v]) =>
          `<tr><td style="color:#666;vertical-align:top">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`,
      )
      .join('') +
    `</table>` +
    `<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap;margin-top:16px">${escapeHtml(s.message)}</p>`
  return { text, html }
}

export async function POST(request: Request): Promise<Response> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400)
  }

  const submission = readSubmission(raw)
  if (!submission) return json({ ok: false, error: 'invalid_body' }, 400)

  // Bots fill the hidden field; tell them it worked and drop it.
  if (submission.company) return json({ ok: true })

  const invalid = validate(submission)
  if (invalid) return json({ ok: false, error: 'validation', field: invalid }, 400)

  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    console.error('contact: RESEND_API_KEY is not set')
    return json({ ok: false, error: 'not_configured' }, 500)
  }

  const { text, html } = buildEmail(submission)
  const payload = {
    from: process.env.CONTACT_FROM || DEFAULT_FROM,
    to: [process.env.CONTACT_TO || DEFAULT_TO],
    reply_to: submission.email,
    subject: `Website enquiry from ${submission.name}`,
    text,
    html,
  }

  const res = await fetch(RESEND_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    console.error(`contact: Resend responded ${res.status}: ${detail}`)
    return json({ ok: false, error: 'send_failed' }, 502)
  }

  return json({ ok: true })
}
