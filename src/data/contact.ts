/**
 * HM Group's real contact details. Everything that shows an email or phone
 * number reads from here, so there is one place to change.
 *
 * The address the contact form is delivered to lives server-side in
 * `api/contact.ts` (CONTACT_TO), and defaults to the same email.
 */
export const contact = {
  email: 'Hmgroup888@mail.ru',
  /** As shown on the page. */
  phone: '+995 571 25 25 02',
  /** E.164, for `tel:` links. */
  phoneHref: 'tel:+995571252502',
  emailHref: 'mailto:Hmgroup888@mail.ru',
} as const
