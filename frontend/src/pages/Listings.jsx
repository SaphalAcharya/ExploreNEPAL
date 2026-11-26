import { useMemo, useState } from 'react'
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { CatalogFeedback, useTrekCatalog } from '../data/TrekCatalogContext'
import { PageHero } from '../components/PageHero'
import { TrekCard } from '../components/TrekCard'

const regions = ['All regions', 'Everest Region', 'Annapurna Region', 'Langtang Region', 'Manaslu Region', 'Mustang Region']
const difficulties = ['Any difficulty', 'Easy', 'Moderate', 'Challenging']

function useTrekFilters() {
  const { treks, count, loading, error, reload } = useTrekCatalog()
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') || '')
  const [region, setRegion] = useState(params.get('region') || 'All regions')
  const [difficulty, setDifficulty] = useState('Any difficulty')
  const [sort, setSort] = useState('Recommended')
  const [mobileFilters, setMobileFilters] = useState(false)
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matches = treks.filter((trek) => (!query || `${trek.name} ${trek.region} ${trek.location}`.toLowerCase().includes(query)) && (region === 'All regions' || trek.location === region) && (difficulty === 'Any difficulty' || trek.difficulty === difficulty))
    if (sort === 'Price: low to high') matches.sort((a, b) => a.price - b.price)
    if (sort === 'Price: high to low') matches.sort((a, b) => b.price - a.price)
    if (sort === 'Duration') matches.sort((a, b) => a.days - b.days)
    return matches
  }, [treks, search, region, difficulty, sort])
  const clear = () => { setSearch(''); setRegion('All regions'); setDifficulty('Any difficulty'); setSort('Recommended') }
  return { search, setSearch, region, setRegion, difficulty, setDifficulty, sort, setSort, filtered, clear, mobileFilters, setMobileFilters, loading, error, reload, count }
}

function Filters({ state }) {
  const { search, setSearch, region, setRegion, difficulty, setDifficulty, sort, setSort, clear } = state
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
    <label className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-white px-4 py-3"><Search size={17} className="shrink-0 text-moss" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search treks or regions" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/40" /></label>
    <select value={region} onChange={(e) => setRegion(e.target.value)} className="rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink/80 outline-none focus:border-forest"><option>All regions</option>{regions.slice(1).map((item) => <option key={item}>{item}</option>)}</select>
    <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink/80 outline-none focus:border-forest">{difficulties.map((item) => <option key={item}>{item}</option>)}</select>
    <label className="flex items-center gap-2 rounded-xl border border-ink/10 bg-white px-4 py-3"><ArrowUpDown size={15} className="shrink-0 text-moss" /><select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full bg-transparent text-sm text-ink/80 outline-none"><option>Recommended</option><option>Price: low to high</option><option>Price: high to low</option><option>Duration</option></select></label>
    <button onClick={clear} className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 text-sm text-ink/55 transition hover:text-forest"><X size={15} />Clear</button>
  </div>
}

export function Destinations({ wishlist, toggleWishlist }) {
  const { treks, loading, error, reload } = useTrekCatalog()
  if (loading || error) return <CatalogFeedback loading={loading} error={error} onRetry={reload} />
  return <>
    <PageHero eyebrow="Made for the curious" title="A little country with a lot of world." description="Find the trail that feels like yours. Every corner of Nepal holds its own kind of wonder." image="https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=2200&q=85" />
    <DestinationIntro treks={treks} />
    <TrekListing wishlist={wishlist} toggleWishlist={toggleWishlist} />
  </>
}

function DestinationIntro({ treks }) {
  const trekBySlug = (slug) => treks.find((trek) => trek.slug === slug)
  const areas = [
    { name: 'Everest Region', text: 'Big peaks, Sherpa warmth, and a trail that lives up to every story.', slug: 'everest-base-camp' },
    { name: 'Annapurna Region', text: 'A world of its own: subtropical valleys to snow-bound high passes.', slug: 'annapurna-circuit' },
    { name: 'Langtang Valley', text: 'Quiet trails, ancient monasteries, and a valley of soaring glaciers.', slug: 'langtang-valley' },
    { name: 'Mustang', text: 'An ancient kingdom tucked into the rain shadow of the Himalayas.', slug: 'upper-mustang' },
  ].flatMap((area) => {
    const trek = trekBySlug(area.slug)
    return trek ? [{ ...area, image: trek.image }] : []
  })
  return <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 md:py-20"><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{areas.map((area) => <a key={area.name} href={`#${area.slug}`} className="group flex items-start gap-4"><span className="h-14 w-14 shrink-0 overflow-hidden rounded-full"><img src={area.image} alt="" className="h-full w-full object-cover transition group-hover:scale-110" /></span><span><span className="font-display text-lg font-semibold">{area.name}</span><span className="mt-1 block text-sm leading-6 text-ink/55">{area.text}</span></span></a>)}</div></section>
}

export function Packages({ wishlist, toggleWishlist }) {
  const state = useTrekFilters()
  return <><PageHero compact eyebrow="Find your kind of wild" title="The trail is yours." description="Small groups, local guides, and thoughtful itineraries. Pick the journey that feels right." image="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2200&q=85" /><TrekListing wishlist={wishlist} toggleWishlist={toggleWishlist} state={state} isPackages /></>
}

function TrekListing({ wishlist, toggleWishlist, state: passedState, isPackages = false }) {
  const ownState = useTrekFilters()
  const state = passedState || ownState
  const { filtered, mobileFilters, setMobileFilters, count } = state
  if (state.loading || state.error) return <CatalogFeedback loading={state.loading} error={state.error} onRetry={state.reload} />
  return <section className="mx-auto max-w-[1320px] px-5 pb-20 sm:px-8 md:pb-28">
    {!isPackages && <div className="mb-8 flex items-end justify-between border-b border-ink/10 pb-6"><div><p className="eyebrow">Find your way</p><h2 className="mt-2 font-display text-3xl font-medium sm:text-[38px]">Trails worth taking.</h2></div><span className="text-sm text-ink/50">{count} beautiful journeys</span></div>}
    <div className="mb-6 flex items-center justify-between gap-3"><p className="text-sm text-ink/55">{filtered.length} {filtered.length === 1 ? 'journey' : 'journeys'} to explore</p><button onClick={() => setMobileFilters(!mobileFilters)} className="flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-sm md:hidden"><SlidersHorizontal size={15} /> Filters</button></div>
    <div className={`${mobileFilters ? 'block' : 'hidden'} mb-7 md:block`}><Filters state={state} /></div>
    {filtered.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((trek) => <div key={trek.slug} id={trek.slug}><TrekCard trek={trek} saved={wishlist.includes(trek.slug)} onToggleSave={toggleWishlist} /></div>)}</div> : <div className="rounded-2xl border border-dashed border-ink/20 py-20 text-center"><p className="font-display text-2xl">No trails found just yet.</p><p className="mt-2 text-sm text-ink/55">Try a different search or clear your filters.</p><button onClick={state.clear} className="button-dark mt-5">Clear filters</button></div>}
  </section>
}
