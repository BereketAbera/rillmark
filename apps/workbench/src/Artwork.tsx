import type { ReactNode } from 'react'

type Illustration = 'river-studio' | 'open-collection' | 'find-thread' | 'quiet-inbox'

/** Adjacent copy carries the meaning; the artwork is decorative. */
export function Artwork({ name, className = '' }: { name: Illustration; className?: string }) {
  return <span className={`workbench-art ${className}`} aria-hidden="true">
    <img className="art-light" src={`/brand/illustration-${name}.svg`} alt="" width="640" height="480" decoding="async" />
    <img className="art-dark" src={`/brand/illustration-${name}-dark.svg`} alt="" width="640" height="480" loading="lazy" decoding="async" />
  </span>
}

export function IllustratedState({ illustration, title, children, actions, compact = false }: { illustration: Illustration; title: string; children: ReactNode; actions?: ReactNode; compact?: boolean }) {
  return <div className={`illustrated-state${compact ? ' illustrated-state-compact' : ''}`}>
    <Artwork name={illustration} />
    <h3>{title}</h3>
    <p>{children}</p>
    {actions && <div className="state-actions">{actions}</div>}
  </div>
}
