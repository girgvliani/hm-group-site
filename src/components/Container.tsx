import type { ReactNode } from 'react'

/**
 * `width` is a prop rather than something callers pass through `className`:
 * a `max-w-*` in `className` sits at the same specificity as the default and
 * loses or wins purely on Tailwind's output order, which is invisible at the
 * call site. Passing it explicitly means only one max-width is ever emitted.
 */
export default function Container({
  children,
  className = '',
  width = 'max-w-7xl',
}: {
  children: ReactNode
  className?: string
  width?: string
}) {
  return <div className={`mx-auto ${width} px-6 ${className}`}>{children}</div>
}
