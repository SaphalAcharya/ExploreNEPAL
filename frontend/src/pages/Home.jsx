import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { testimonials } from "../data/siteContent";
import { CatalogFeedback, useTrekCatalog } from "../data/TrekCatalogContext";
import { TrekCard } from "../components/TrekCard";
import { SectionHeading } from "../components/SectionHeading";
import logoMark from "../assets/explore-nepal-logo.svg";

const regions = [
  "All regions",
  "Everest Region",
  "Annapurna Region",
  "Langtang Region",
  "Manaslu Region",
  "Mustang Region",
];

export function Home({ wishlist, toggleWishlist }) {
  const { treks, loading, error, reload } = useTrekCatalog();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All regions");
  const navigate = useNavigate();
  if (loading || error)
    return <CatalogFeedback loading={loading} error={error} onRetry={reload} />;
  const submitSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (region !== "All regions") params.set("region", region);
    navigate(`/packages${params.size ? `?${params.toString()}` : ""}`);
  };
  const trekBySlug = (slug) => treks.find((trek) => trek.slug === slug);
  const featuredTreks = [
    "everest-base-camp",
    "annapurna-circuit",
    "mardi-himal",
    "langtang-valley",
  ]
    .map(trekBySlug)
    .filter(Boolean);
  const destinations = [
    {
      name: "Everest",
      sub: "Khumbu Region",
      slug: "everest-base-camp",
      extra: "col-span-2 row-span-2 min-h-[360px] sm:min-h-[490px]",
    },
    {
      name: "Annapurna",
      sub: "Annapurna Region",
      slug: "annapurna-circuit",
      extra: "min-h-[175px] sm:min-h-[235px]",
    },
    {
      name: "Mustang",
      sub: "The hidden kingdom",
      slug: "upper-mustang",
      extra: "min-h-[175px] sm:min-h-[235px]",
    },
    {
      name: "Langtang",
      sub: "Valley of glaciers",
      slug: "langtang-valley",
      extra: "min-h-[175px] sm:min-h-[235px]",
    },
    {
      name: "Mardi Himal",
      sub: "The quieter side",
      slug: "mardi-himal",
      extra: "min-h-[175px] sm:min-h-[235px]",
    },
  ].flatMap((destination) => {
    const trek = trekBySlug(destination.slug);
    return trek ? [{ ...destination, image: trek.image }] : [];
  });
  return (
    <>
      <section className="home-hero relative flex min-h-[650px] items-center overflow-hidden sm:min-h-[710px]">
        <img
          src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2200&q=90"
          alt="Snow-capped Himalayan mountains in Nepal"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102820]/80 via-[#102820]/35 to-[#102820]/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102820]/30 via-transparent to-[#102820]/10" />
        <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-24 pt-20 text-white sm:px-8 md:pb-28">
          <div className="max-w-[760px]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[.2em] backdrop-blur-sm">
              <img src={logoMark} alt="" className="h-6 w-6" />
              A little closer to extraordinary
            </div>
            <h1 className="font-display text-[54px] font-medium leading-[.99] tracking-[-.04em] sm:text-[76px] md:text-[92px]">
              Find your way
              <br />
              <span className="italic text-[#d7dfca]">into the wild.</span>
            </h1>
            <p className="mt-6 max-w-[480px] text-[15px] leading-7 text-white/85 sm:text-[17px] sm:leading-8">
              Slow down. Look up. Let the Himalayas change your perspective on
              what matters.
            </p>
          </div>
          <form
            onSubmit={submitSearch}
            className="mt-10 flex max-w-[800px] flex-col gap-3 rounded-[18px] bg-white p-3 shadow-2xl sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:p-2"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 px-3 sm:px-5">
              <Search size={18} className="shrink-0 text-forest/65" />
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-[.13em] text-ink/45">
                  Where to?
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find your next adventure"
                  className="w-full bg-transparent pt-1 text-sm text-ink outline-none placeholder:text-ink/40"
                />
              </span>
            </label>
            <span className="hidden h-9 w-px bg-ink/10 sm:block" />
            <label className="flex items-center gap-3 px-3 sm:min-w-[220px] sm:px-5">
              <MapPin size={18} className="shrink-0 text-forest/65" />
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-[.13em] text-ink/45">
                  Region
                </span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-transparent pt-1 text-sm text-ink outline-none"
                >
                  {regions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </span>
            </label>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-moss sm:py-4"
            >
              Explore treks <ArrowRight size={16} />
            </button>
          </form>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/75">
            <span className="flex items-center gap-1.5">
              <Star size={13} fill="currentColor" /> 4.9/5 from 1,200+ happy
              trekkers
            </span>
            <span className="hidden h-3 w-px bg-white/40 sm:block" />
            <span>Locally guided, thoughtfully planned</span>
          </div>
        </div>
        <a
          href="#discover"
          className="absolute bottom-7 right-7 hidden items-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-white/80 md:flex"
        >
          Scroll to explore{" "}
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40">
            <ArrowDown size={14} />
          </span>
        </a>
      </section>
      <section
        id="discover"
        className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="The good stuff"
            title="A few trails we can’t stop thinking about."
            description="Big Himalayan moments, with the right people by your side. These are some of our all-time favorites."
          />
          <Link to="/packages" className="link-arrow shrink-0">
            See all treks <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTreks.map((trek) => (
            <TrekCard
              key={trek.slug}
              trek={trek}
              saved={wishlist.includes(trek.slug)}
              onToggleSave={toggleWishlist}
            />
          ))}
        </div>
      </section>
      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 md:grid-cols-[.95fr_1.05fr] md:items-center md:gap-20 md:py-24">
          <div className="relative min-h-[440px] overflow-hidden rounded-[22px] sm:min-h-[570px]">
            <img
              src="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=85"
              alt="Hiker looking out over a Himalayan valley"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-white/90 p-4 backdrop-blur">
              <p className="font-display text-lg font-semibold">
                More than a view.
              </p>
              <p className="mt-1 text-xs text-ink/60">
                A way to feel truly part of a place.
              </p>
            </div>
          </div>
          <div>
            <SectionHeading
              eyebrow="A different kind of journey"
              title="Come for the mountains. Leave with a little more."
              description="We’re a small team of local guides, big-hearted hosts, and forever-curious travelers. We make thoughtful trips for people who want to feel a place, not just see it."
            />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="border-t border-ink/15 pt-4">
                <Compass size={21} className="text-forest" />
                <h3 className="mt-3 font-semibold">Local, always</h3>
                <p className="mt-1 text-sm leading-6 text-ink/55">
                  Our guides grew up here. They know every switchback, story,
                  and teahouse owner by name.
                </p>
              </div>
              <div className="border-t border-ink/15 pt-4">
                <ShieldCheck size={21} className="text-forest" />
                <h3 className="mt-3 font-semibold">Thoughtfully paced</h3>
                <p className="mt-1 text-sm leading-6 text-ink/55">
                  Smaller groups and slower days make for safer, richer, more
                  meaningful adventures.
                </p>
              </div>
            </div>
            <Link to="/about" className="button-dark mt-8">
              Get to know us <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Places that stay with you"
            title="A country of a thousand horizons."
            description="From the tallest peaks on Earth to sun-warmed desert valleys, every region has its own kind of magic."
          />
          <Link to="/destinations" className="link-arrow shrink-0">
            Explore destinations <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {destinations.map((place) => (
            <Link
              key={place.name}
              to={`/treks/${place.slug}`}
              className={`image-tile ${place.extra}`}
            >
              <img src={place.image} alt={place.name} loading="lazy" />
              <div className="image-tile-shade" />
              <div className="absolute bottom-5 left-5 text-white sm:bottom-6 sm:left-6">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-white/75">
                  {place.sub}
                </p>
                <p className="mt-1 font-display text-xl font-semibold sm:text-[26px]">
                  {place.name}
                </p>
              </div>
              <span className="absolute bottom-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/50 text-white sm:bottom-6 sm:right-6">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-forest py-20 text-white md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Good words from the trail"
              title="The kind of trip you keep talking about."
              description="Real notes from people who found a little more than they expected."
            />
            <div className="text-sm text-white/70">
              <span className="text-2xl font-semibold text-white">4.9</span> / 5
              average rating <span className="ml-2 text-amber-300">★★★★★</span>
            </div>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <article
                key={item.name}
                className="rounded-2xl border border-white/15 bg-white/[.06] p-6 sm:p-7"
              >
                <div className="text-[13px] tracking-[.18em] text-amber-300">
                  ★★★★★
                </div>
                <p className="mt-5 min-h-[100px] font-display text-[19px] leading-7 text-white/90">
                  “{item.quote}”
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-xs font-semibold">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="mt-0.5 text-xs text-white/55">
                      {item.country} · {item.trek}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] px-5 py-16 text-center sm:px-8 md:py-20">
        <p className="eyebrow">The mountains are waiting</p>
        <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-medium sm:text-[42px]">
          Your next story starts somewhere up there.
        </h2>
        <Link to="/packages" className="button-dark mt-7">
          Find your trek <ArrowRight size={15} />
        </Link>
      </section>
    </>
  );
}
