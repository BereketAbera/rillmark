import { ArrowDownToLine } from 'lucide-react'
import { Button } from 'rillmark/button'
import { BrandArtwork } from './brand-art'
import brand from '../brand/manifest.json'

export default function IllustrationsPage() {
  return <article className="illustrations-page">
    <div className="page-eyebrow">THE RILLMARK COLLECTION <span>/</span> ORIGINAL VECTORS</div>
    <header className="illustrations-heading">
      <div><h1>Collected <em>currents.</em></h1><p>River lines. Folded paper. A little room to breathe. Four illustrations drawn for the spaces between the work.</p></div>
      <Button asChild variant="outline"><a href="/brand/rillmark-illustrations.zip" download><ArrowDownToLine aria-hidden="true"/>Download the collection</a></Button>
    </header>
    <div className="illustration-grid">
      {brand.illustrations.map((art, index) => <figure className="illustration-card" key={art.name}>
        <BrandArtwork name={art.name}/>
        <figcaption><span className="overline">0{index + 1} / COLLECTED CURRENTS</span><h2>{art.title}</h2><p>{art.description}</p>
          <div className="illustration-downloads"><a href={`/brand/editable/illustration-${art.name}.svg`} download aria-label={`Download ${art.title}, light SVG`}>Light SVG <ArrowDownToLine aria-hidden="true" size={14}/></a><a href={`/brand/editable/illustration-${art.name}-dark.svg`} download aria-label={`Download ${art.title}, dark SVG`}>Dark SVG <ArrowDownToLine aria-hidden="true" size={14}/></a></div>
        </figcaption>
      </figure>)}
    </div>
    <aside className="illustration-notes"><div><h2>Make them part of your world.</h2><p>Use them in empty states, welcome screens, documentation, or your next project. Each scene comes in light and dark, with named Inkscape layers and editable vector shapes. No fonts or external images required.</p></div><p>Free for personal and commercial work under the <a href="/brand/illustrations-LICENSE.txt">MIT license</a>. Keep the 4:3 proportions, give the artwork some space, and let your interface do the talking.</p></aside>
  </article>
}
