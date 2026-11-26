import { useCallback, useEffect, useState } from 'react'
import { Check, Plus, RefreshCw, Save } from 'lucide-react'
import { deleteFromApi, fetchFromApi, patchToApi, postToApi } from '../lib/api'

const tabs = [
  { key: 'bookings', label: 'Bookings', endpoint: '/staff/bookings/' },
  { key: 'contacts', label: 'Contact messages', endpoint: '/staff/contacts/' },
  { key: 'newsletter', label: 'Subscribers', endpoint: '/staff/newsletter-subscriptions/' },
  { key: 'treks', label: 'Treks', endpoint: '/staff/treks/' },
]
const statuses = {
  bookings: ['new', 'reviewing', 'confirmed', 'declined'],
  contacts: ['new', 'responded', 'closed'],
}
const panelClass = 'rounded-2xl border border-ink/10 bg-white p-5 sm:p-6'
const inputClass = 'mt-1 w-full rounded-lg border border-ink/10 px-3 py-2.5 text-sm outline-none focus:border-forest'

async function fetchAll(endpoint) {
  const rows = []
  let page = 1
  let response
  do {
    response = await fetchFromApi(`${endpoint}?page=${page}`)
    rows.push(...response.results)
    page += 1
  } while (response.next)
  return rows
}

function prettyDate(value) {
  return new Date(value).toLocaleString()
}

export function StaffDashboard() {
  const [activeTab, setActiveTab] = useState('bookings')
  const [records, setRecords] = useState({ bookings: [], contacts: [], newsletter: [], treks: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [savingId, setSavingId] = useState(null)
  const [editingTrek, setEditingTrek] = useState(null)
  const [savingTrek, setSavingTrek] = useState(false)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const results = await Promise.all(tabs.map((tab) => fetchAll(tab.endpoint)))
      setRecords(Object.fromEntries(tabs.map((tab, index) => [tab.key, results[index]])))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const updateRecord = async (tab, id, patch) => {
    const endpoint = tabs.find((item) => item.key === tab).endpoint
    setSavingId(`${tab}-${id}`)
    setError('')
    setSuccess('')
    try {
      const updated = await patchToApi(`${endpoint}${id}/`, patch)
      setRecords((current) => ({
        ...current,
        [tab]: current[tab].map((record) => record.id === id ? updated : record),
      }))
      setSuccess('Changes saved.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingId(null)
    }
  }

  const startNewTrek = () => {
    setEditingTrek({
      slug: '',
      name: '',
      region: '',
      location: '',
      days: 1,
      difficulty: 'Moderate',
      price: '0',
      rating: '0',
      reviews: 0,
      elevation: '',
      image: '',
      description: '',
      highlights: '',
      itinerary: '',
      is_active: true,
    })
  }

  const editTrek = (trek) => setEditingTrek({
    ...trek,
    highlights: trek.highlights.join('\n'),
    itinerary: trek.itinerary.join('\n'),
  })

  const saveTrek = async (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    const payload = {
      ...values,
      days: Number(values.days),
      price: Number(values.price),
      rating: Number(values.rating),
      reviews: Number(values.reviews),
      is_active: values.is_active === 'true',
      highlights: values.highlights.split('\n').map((item) => item.trim()).filter(Boolean),
      itinerary: values.itinerary.split('\n').map((item) => item.trim()).filter(Boolean),
    }
    setSavingTrek(true)
    setError('')
    setSuccess('')
    try {
      const saved = editingTrek.id
        ? await patchToApi(`/staff/treks/${editingTrek.id}/`, payload)
        : await postToApi('/staff/treks/', payload)
      setRecords((current) => ({
        ...current,
        treks: editingTrek.id
          ? current.treks.map((trek) => trek.id === saved.id ? saved : trek)
          : [...current.treks, saved].sort((a, b) => a.name.localeCompare(b.name)),
      }))
      setEditingTrek(null)
      setSuccess('Trek saved.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingTrek(false)
    }
  }

  const deactivateTrek = async (trek) => {
    setError('')
    setSuccess('')
    try {
      const updated = await patchToApi(`/staff/treks/${trek.id}/`, { is_active: !trek.is_active })
      setRecords((current) => ({
        ...current,
        treks: current.treks.map((item) => item.id === trek.id ? updated : item),
      }))
      setSuccess(`Trek ${updated.is_active ? 'activated' : 'hidden'}.`)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const removeTrek = async (trek) => {
    if (!window.confirm(`Permanently remove ${trek.name}? Treks with booking requests cannot be removed; hide them instead.`)) return
    setError('')
    setSuccess('')
    try {
      await deleteFromApi(`/staff/treks/${trek.id}/`)
      setRecords((current) => ({ ...current, treks: current.treks.filter((item) => item.id !== trek.id) }))
      setSuccess('Trek removed.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const currentTab = tabs.find((tab) => tab.key === activeTab)

  return <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16">
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="eyebrow">Staff workspace</p><h1 className="mt-2 font-display text-3xl font-medium sm:text-4xl">Management dashboard.</h1><p className="mt-2 text-sm text-ink/55">Review requests and keep the trek catalog up to date.</p></div>
      <button type="button" onClick={loadDashboard} disabled={loading} className="flex items-center justify-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-sm font-medium hover:border-forest disabled:opacity-50"><RefreshCw size={15} /> Refresh</button>
    </div>

    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tabs.map((tab) => <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)} className={`rounded-2xl border p-4 text-left transition ${activeTab === tab.key ? 'border-forest bg-forest text-white' : 'border-ink/10 bg-white hover:border-forest'}`}><span className="block text-xs opacity-70">{tab.label}</span><span className="mt-1 block font-display text-2xl font-semibold">{records[tab.key].length}</span></button>)}
    </div>

    {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {success && <p role="status" className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"><Check size={16} />{success}</p>}
    {loading && <p className="mt-8 text-sm text-ink/60" role="status">Loading dashboard records…</p>}

    {!loading && activeTab === 'bookings' && <div className={`${panelClass} mt-7 overflow-x-auto`}>
      <h2 className="font-display text-2xl font-semibold">Booking requests</h2>
      {!records.bookings.length ? <p className="mt-5 text-sm text-ink/55">No booking requests yet.</p> : <table className="mt-5 w-full min-w-[900px] text-left text-sm"><thead className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50"><tr><th className="pb-3 pr-4">Customer</th><th className="pb-3 pr-4">Trek</th><th className="pb-3 pr-4">Start date</th><th className="pb-3 pr-4">Group</th><th className="pb-3 pr-4">Notes</th><th className="pb-3">Status</th></tr></thead><tbody>{records.bookings.map((item) => <tr key={item.id} className="border-b border-ink/[.07] align-top"><td className="py-4 pr-4"><p className="font-semibold">{item.first_name} {item.last_name}</p><a href={`mailto:${item.email}`} className="mt-1 block text-xs text-forest underline">{item.email}</a><p className="mt-1 text-xs text-ink/55">{item.phone}</p></td><td className="py-4 pr-4">{item.trek_name}</td><td className="py-4 pr-4">{item.preferred_start_date}</td><td className="py-4 pr-4">{item.travelers}</td><td className="max-w-[220px] whitespace-pre-wrap py-4 pr-4 text-xs text-ink/60">{item.notes || '—'}</td><td className="py-4"><select aria-label={`Booking status for ${item.email}`} value={item.status} disabled={savingId === `bookings-${item.id}`} onChange={(event) => updateRecord('bookings', item.id, { status: event.target.value })} className="rounded-lg border border-ink/10 bg-white px-2.5 py-2 text-xs capitalize"><option value="new">New</option><option value="reviewing">Reviewing</option><option value="confirmed">Confirmed</option><option value="declined">Declined</option></select></td></tr>)}</tbody></table>}
    </div>}

    {!loading && activeTab === 'contacts' && <div className={`${panelClass} mt-7`}>
      <h2 className="font-display text-2xl font-semibold">Contact messages</h2>
      {!records.contacts.length ? <p className="mt-5 text-sm text-ink/55">No contact messages yet.</p> : <div className="mt-5 grid gap-4">{records.contacts.map((item) => <article key={item.id} className="rounded-xl border border-ink/10 p-4"><div className="flex flex-col justify-between gap-3 sm:flex-row"><div><p className="font-semibold">{item.name}</p><a className="text-sm text-forest underline" href={`mailto:${item.email}`}>{item.email}</a>{item.interest_name && <p className="mt-1 text-xs text-ink/55">Interested in {item.interest_name}</p>}</div><select aria-label={`Message status for ${item.email}`} value={item.status} disabled={savingId === `contacts-${item.id}`} onChange={(event) => updateRecord('contacts', item.id, { status: event.target.value })} className="h-fit rounded-lg border border-ink/10 bg-white px-2.5 py-2 text-xs capitalize"><option value="new">New</option><option value="responded">Responded</option><option value="closed">Closed</option></select></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ink/70">{item.message}</p><p className="mt-3 text-xs text-ink/45">{prettyDate(item.created_at)}</p></article>)}</div>}
    </div>}

    {!loading && activeTab === 'newsletter' && <div className={`${panelClass} mt-7 overflow-x-auto`}>
      <h2 className="font-display text-2xl font-semibold">Newsletter subscribers</h2>
      {!records.newsletter.length ? <p className="mt-5 text-sm text-ink/55">No subscribers yet.</p> : <table className="mt-5 w-full min-w-[500px] text-left text-sm"><thead className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50"><tr><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Subscribed</th><th className="pb-3">Status</th></tr></thead><tbody>{records.newsletter.map((item) => <tr key={item.id} className="border-b border-ink/[.07]"><td className="py-4 pr-4"><a href={`mailto:${item.email}`} className="text-forest underline">{item.email}</a></td><td className="py-4 pr-4">{prettyDate(item.created_at)}</td><td className="py-4"><button type="button" disabled={savingId === `newsletter-${item.id}`} onClick={() => updateRecord('newsletter', item.id, { is_active: !item.is_active })} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${item.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-ink/5 text-ink/55'}`}>{item.is_active ? 'Active' : 'Unsubscribed'}</button></td></tr>)}</tbody></table>}
    </div>}

    {!loading && activeTab === 'treks' && <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,.9fr)]">
      <div className={panelClass}>
        <div className="flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-semibold">Trek catalog</h2><button type="button" onClick={startNewTrek} className="flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-moss"><Plus size={14} /> Add trek</button></div>
        <div className="mt-5 grid gap-3">{records.treks.map((trek) => <article key={trek.id} className="flex flex-col justify-between gap-3 rounded-xl border border-ink/10 p-4 sm:flex-row sm:items-center"><div><p className="font-semibold">{trek.name}</p><p className="mt-1 text-xs text-ink/55">{trek.location} · {trek.days} days · ${trek.price}</p><span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${trek.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-ink/5 text-ink/55'}`}>{trek.is_active ? 'Active' : 'Hidden'}</span></div><div className="flex gap-2"><button type="button" onClick={() => editTrek(trek)} className="rounded-full border border-ink/15 px-3 py-2 text-xs font-semibold hover:border-forest">Edit</button><button type="button" onClick={() => deactivateTrek(trek)} className="rounded-full border border-ink/15 px-3 py-2 text-xs font-semibold hover:border-forest">{trek.is_active ? 'Hide' : 'Activate'}</button><button type="button" onClick={() => removeTrek(trek)} className="rounded-full border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button></div></article>)}</div>
      </div>
      {editingTrek && <form onSubmit={saveTrek} className={`${panelClass} grid gap-4`}>
        <div className="flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">{editingTrek.id ? 'Edit trek' : 'Add trek'}</h2><button type="button" onClick={() => setEditingTrek(null)} className="text-sm text-ink/50 hover:text-ink">Cancel</button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium">Name<input required name="name" value={editingTrek.name} onChange={(e) => setEditingTrek({ ...editingTrek, name: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Slug<input required name="slug" value={editingTrek.slug} onChange={(e) => setEditingTrek({ ...editingTrek, slug: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Region<input required name="region" value={editingTrek.region} onChange={(e) => setEditingTrek({ ...editingTrek, region: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Location<input required name="location" value={editingTrek.location} onChange={(e) => setEditingTrek({ ...editingTrek, location: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Days<input required min="1" type="number" name="days" value={editingTrek.days} onChange={(e) => setEditingTrek({ ...editingTrek, days: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Difficulty<select name="difficulty" value={editingTrek.difficulty} onChange={(e) => setEditingTrek({ ...editingTrek, difficulty: e.target.value })} className={inputClass}><option>Easy</option><option>Moderate</option><option>Challenging</option></select></label>
          <label className="text-xs font-medium">Price (USD)<input required min="0" step="0.01" type="number" name="price" value={editingTrek.price} onChange={(e) => setEditingTrek({ ...editingTrek, price: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Rating (0–5)<input required min="0" max="5" step="0.01" type="number" name="rating" value={editingTrek.rating} onChange={(e) => setEditingTrek({ ...editingTrek, rating: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Reviews<input required min="0" type="number" name="reviews" value={editingTrek.reviews} onChange={(e) => setEditingTrek({ ...editingTrek, reviews: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Elevation<input required name="elevation" value={editingTrek.elevation} onChange={(e) => setEditingTrek({ ...editingTrek, elevation: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium sm:col-span-2">Image URL<input required type="url" name="image" value={editingTrek.image} onChange={(e) => setEditingTrek({ ...editingTrek, image: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium sm:col-span-2">Description<textarea required name="description" rows="3" value={editingTrek.description} onChange={(e) => setEditingTrek({ ...editingTrek, description: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Highlights <span className="font-normal text-ink/45">(one per line)</span><textarea required name="highlights" rows="4" value={editingTrek.highlights} onChange={(e) => setEditingTrek({ ...editingTrek, highlights: e.target.value })} className={inputClass} /></label>
          <label className="text-xs font-medium">Itinerary <span className="font-normal text-ink/45">(one day per line)</span><textarea required name="itinerary" rows="4" value={editingTrek.itinerary} onChange={(e) => setEditingTrek({ ...editingTrek, itinerary: e.target.value })} className={inputClass} /></label>
          <label className="flex items-center gap-2 text-xs font-medium sm:col-span-2"><input type="checkbox" name="is_active" value="true" checked={editingTrek.is_active} onChange={(e) => setEditingTrek({ ...editingTrek, is_active: e.target.checked })} /> Show this trek in the public catalog</label>
        </div>
        <button disabled={savingTrek} className="button-dark w-full disabled:opacity-60"><Save size={15} />{savingTrek ? 'Saving…' : 'Save trek'}</button>
      </form>}
    </div>}
    {!loading && !records[currentTab.key].length && <span className="sr-only">No records in this section.</span>}
  </section>
}
