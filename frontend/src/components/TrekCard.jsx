import { ArrowUpRight, Heart, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/formatters'

export function TrekCard({ trek, saved = false, onToggleSave }) {
  return <article className="trek-card group overflow-hidden rounded-[18px] border border-ink/[.08] bg-white">
    <div className="relative aspect-[1.2/1] overflow-hidden">
      <Link to={`/treks/${trek.slug}`} aria-label={`Discover ${trek.name}`}><img src={trek.image} alt={`${trek.name} in Nepal`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" /></Link>
      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.13em] text-forest backdrop-blur">{trek.difficulty}</span>
      <button onClick={() => onToggleSave?.(trek.slug)} aria-label={saved ? `Remove ${trek.name} from wishlist` : `Save ${trek.name}`} className={`absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${saved ? 'bg-forest text-white' : 'bg-white/90 text-ink hover:bg-white'}`}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
      <span className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-forest backdrop-blur"><Star size={12} fill="currentColor" className="mr-1 inline -mt-0.5" />{Number(trek.rating)}</span>
    </div>
    <div className="p-5"><div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[.12em] text-moss"><MapPin size={13} />{trek.region}</div>
      <Link to={`/treks/${trek.slug}`} className="mt-2 block font-display text-[21px] font-semibold leading-tight text-ink transition hover:text-forest">{trek.name}</Link>
      <div className="mt-4 flex items-center justify-between border-t border-ink/[.08] pt-4"><div className="text-xs text-ink/55">{trek.days} days <span className="mx-1.5">·</span> {trek.reviews} reviews</div><div className="flex items-center gap-2"><span className="text-xs text-ink/50">from</span><span className="font-semibold text-forest">${formatPrice(trek.price)}</span><Link to={`/treks/${trek.slug}`} aria-label={`View ${trek.name}`} className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 transition hover:border-forest hover:bg-forest hover:text-white"><ArrowUpRight size={15} /></Link></div></div>
    </div>
  </article>
}
