import { cn } from '@/lib/rillmark-utils'

/** Decorative artwork; the surrounding heading supplies its meaning. */
export function BrandArtwork({ name, className }: { name: string; className?: string }) {
  return <span className={cn('brand-art', className)} aria-hidden="true">
    <img className="brand-art-day" src={`/brand/illustration-${name}.svg`} alt="" width="640" height="480" loading="lazy" decoding="async" />
    <img className="brand-art-night" src={`/brand/illustration-${name}-dark.svg`} alt="" width="640" height="480" loading="lazy" decoding="async" />
  </span>
}
