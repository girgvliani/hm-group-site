const DOT_COUNT = 8

export default function DotSpinner({
  size = 20,
  className = '',
}: {
  size?: number
  className?: string
}) {
  const dots = Array.from({ length: DOT_COUNT })
  const radius = size / 2 - size / 10

  return (
    <span
      className={`animate-spin-slow relative inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {dots.map((_, i) => {
        const angle = (i / DOT_COUNT) * Math.PI * 2
        const x = size / 2 + radius * Math.cos(angle)
        const y = size / 2 + radius * Math.sin(angle)
        const dotSize = Math.max(1.5, size / 10)
        return (
          <span
            key={i}
            className="absolute rounded-[1px] bg-current"
            style={{
              width: dotSize,
              height: dotSize,
              left: x - dotSize / 2,
              top: y - dotSize / 2,
              transform: `rotate(${angle}rad)`,
              opacity: 0.35 + 0.65 * (i / DOT_COUNT),
            }}
          />
        )
      })}
    </span>
  )
}
