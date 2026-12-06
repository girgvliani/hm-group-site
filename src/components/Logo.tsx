/**
 * The client's HM Group logo (TSK-13), traced from their logo.pdf.
 * `light` is the reversed version for dark backgrounds: the navy square and
 * "Group" turn white, the orange stays.
 */
export default function Logo({ light = false, className = '' }: { light?: boolean; className?: string }) {
  return (
    <img
      src={light ? '/hm-logo-light.svg' : '/hm-logo.svg'}
      alt="HM Group"
      width={166}
      height={78}
      className={`w-auto ${className}`}
    />
  )
}
