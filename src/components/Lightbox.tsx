import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

interface LightboxProps {
  src: string
  alt: string
  onClose: () => void
}

/**
 * Full-screen view of one catalogue photo. A native <dialog> so Escape, focus
 * trapping and the backdrop come from the browser; clicking anywhere closes it.
 */
export default function Lightbox({ src, alt, onClose }: LightboxProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-deep/90"
    >
      <figure className="flex h-full w-full cursor-zoom-out items-center justify-center p-4 sm:p-10">
        <img src={src} alt={alt} className="max-h-full max-w-full rounded-sm object-contain shadow-2xl" />
      </figure>
      <button
        type="button"
        onClick={onClose}
        aria-label={t('pages.catalogue.close')}
        className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-paper/90 text-2xl leading-none text-ink transition hover:bg-paper"
      >
        ×
      </button>
    </dialog>
  )
}
