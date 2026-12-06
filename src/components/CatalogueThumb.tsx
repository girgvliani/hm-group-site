/**
 * Placeholder artwork for catalogue items we have no photograph of yet.
 *
 * Deliberately line art in the site's own palette rather than stock
 * photography: the free-licence pools have nothing usable for uPVC profiles,
 * handles, hinges or seals, and a mismatched photo of someone's house reads as
 * a mistake. A drawn glyph reads as "photo pending", which is the truth until
 * the client sends their own.
 */
export type Glyph =
  | 'glazing'
  | 'sliding'
  | 'railing'
  | 'door'
  | 'profile'
  | 'window'
  | 'hardware'

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function Art({ glyph }: { glyph: Glyph }) {
  switch (glyph) {
    case 'glazing':
      return (
        <g {...STROKE}>
          <rect x="14" y="8" width="52" height="64" />
          <path d="M40 8v64M14 29h52M14 50h52" />
          <path d="M22 16l10 10M22 37l10 10" strokeWidth="1" opacity="0.5" />
        </g>
      )
    case 'sliding':
      return (
        <g {...STROKE}>
          <rect x="8" y="14" width="34" height="52" />
          <rect x="38" y="20" width="34" height="52" />
          <path d="M30 40h-9m0 0l4-4m-4 4l4 4" strokeWidth="1.2" />
          <path d="M50 46h9m0 0l-4-4m4 4l-4 4" strokeWidth="1.2" />
        </g>
      )
    case 'railing':
      return (
        <g {...STROKE}>
          <path d="M8 22h64M8 64h64" />
          <path d="M16 22v42M40 22v42M64 22v42" />
          <rect x="20" y="30" width="16" height="26" strokeWidth="1" opacity="0.45" />
          <rect x="44" y="30" width="16" height="26" strokeWidth="1" opacity="0.45" />
        </g>
      )
    case 'door':
      return (
        <g {...STROKE}>
          <rect x="20" y="8" width="40" height="64" />
          <rect x="27" y="16" width="26" height="24" strokeWidth="1" opacity="0.5" />
          <circle cx="52" cy="48" r="2.2" />
          <path d="M20 72h40" strokeWidth="2" />
        </g>
      )
    case 'profile':
      return (
        <g {...STROKE}>
          <rect x="10" y="20" width="60" height="40" />
          <rect x="17" y="27" width="20" height="26" />
          <rect x="43" y="27" width="20" height="26" />
          <path d="M37 33h6M37 47h6" strokeWidth="1" opacity="0.6" />
        </g>
      )
    case 'window':
      return (
        <g {...STROKE}>
          <rect x="12" y="12" width="56" height="56" />
          <rect x="19" y="19" width="19" height="42" />
          <rect x="42" y="19" width="19" height="42" />
          <path d="M38 38h4" strokeWidth="2.5" />
        </g>
      )
    case 'hardware':
      return (
        <g {...STROKE}>
          <circle cx="30" cy="40" r="11" />
          <circle cx="30" cy="40" r="3.4" />
          <path d="M30 34h26a4 4 0 0 1 0 8H41" />
          <path d="M18 24v32" strokeWidth="1" opacity="0.45" />
        </g>
      )
  }
}

export default function CatalogueThumb({
  glyph,
  label,
}: {
  glyph: Glyph
  label: string
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex h-full w-full items-center justify-center bg-paper-dim text-mid"
    >
      <svg viewBox="0 0 80 80" className="h-1/2 w-1/2 max-h-32 max-w-32" aria-hidden="true">
        <Art glyph={glyph} />
      </svg>
    </div>
  )
}
