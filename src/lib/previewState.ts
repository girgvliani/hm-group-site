import { useSyncExternalStore } from 'react'

/**
 * Page states that only the CMS's Live Preview can switch on, so editors can
 * see texts that normally appear only after an action (form errors, the
 * "message sent" panel). Always null on the real website.
 */
export interface ContactPreview {
  status: 'idle' | 'sending' | 'sent' | 'error'
  /** Field -> translation key of the error shown under it. */
  errors: Partial<Record<'name' | 'email' | 'message', string>>
}

let contact: ContactPreview | null = null
const listeners = new Set<() => void>()

export function setContactPreview(next: ContactPreview | null) {
  if (JSON.stringify(next) === JSON.stringify(contact)) return
  contact = next
  listeners.forEach((listener) => listener())
}

export function useContactPreview(): ContactPreview | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => contact,
  )
}
