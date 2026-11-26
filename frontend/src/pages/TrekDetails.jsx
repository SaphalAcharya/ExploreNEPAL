import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Heart,
  MapPin,
  Mountain,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { CatalogFeedback, useTrekCatalog } from "../data/TrekCatalogContext";
import { formatPrice } from "../lib/formatters";
import { PageHero } from "../components/PageHero";
import { TrekCard } from "../components/TrekCard";

export function TrekDetails({ wishlist, toggleWishlist }) {
  const { slug } = useParams();
  const { treks, loading, error, reload } = useTrekCatalog();
  const [activeImage, setActiveImage] = useState(0);
  if (loading || error)
    return <CatalogFeedback loading={loading} error={error} onRetry={reload} />;
  const trek = treks.find((item) => item.slug === slug);
  if (!trek)
    return (
      <CatalogFeedback
        error="This trek could not be found."
        onRetry={() => window.history.back()}
      />
    );
  const images = [
    trek.image,
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
  ];
  const related = treks
    .filter(
      (item) => item.slug !== trek.slug && item.location === trek.location,
    )
    .slice(0, 3);
  const gallery = [...related.map((item) => item.image), ...images].slice(0, 4);
  return (
    <>
      <PageHero
        compact
        eyebrow={`${trek.region} · ${trek.days} days`}
        title={trek.name}
        description={trek.description}
        image={trek.image}
      />
      <div className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/packages"
            className="flex items-center gap-2 text-sm text-ink/55 transition hover:text-forest"
          >
            <ArrowUpRight size={15} className="rotate-[225deg]" /> All treks
          </Link>
          <button
            onClick={() => toggleWishlist(trek.slug)}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${wishlist.includes(trek.slug) ? "border-forest bg-forest text-white" : "border-ink/15 hover:border-forest"}`}
          >
            <Heart
              size={15}
              fill={wishlist.includes(trek.slug) ? "currentColor" : "none"}
            />
            {wishlist.includes(trek.slug)
              ? "Saved to wishlist"
              : "Save this trek"}
          </button>
        </div>
        <div className="grid gap-2 overflow-hidden rounded-[18px] sm:grid-cols-[1.7fr_1fr_1fr] sm:grid-rows-2">
          <button
            onClick={() => setActiveImage((activeImage + 1) % images.length)}
            className="relative row-span-2 h-[320px] overflow-hidden sm:h-[440px]"
          >
            <img
              src={images[activeImage]}
              alt={`${trek.name} mountain scenery`}
              className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
            />
          </button>
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              onClick={() => setActiveImage(index % images.length)}
              className={`relative hidden h-[218px] overflow-hidden sm:block`}
            >
              <img
                src={image}
                alt={`${trek.name} trail view ${index + 1}`}
                className="h-full w-full object-cover transition duration-500 hover:scale-[1.04]"
              />
              {index === 3 && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-sm font-semibold text-white">
                  View gallery
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <section className="mx-auto grid max-w-[1320px] gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-[1fr_370px] lg:gap-20">
        <div>
          <div className="flex flex-wrap gap-6 border-b border-ink/10 py-5 text-sm text-ink/65">
            <span className="flex items-center gap-2">
              <Clock3 size={17} className="text-moss" />
              {trek.days} days
            </span>
            <span className="flex items-center gap-2">
              <Mountain size={17} className="text-moss" />
              {trek.elevation}
            </span>
            <span className="flex items-center gap-2">
              <Star size={16} className="fill-current text-amber-500" />
              {Number(trek.rating)} ({trek.reviews} reviews)
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-moss" />
              {trek.location}
            </span>
          </div>
          <div className="py-8">
            <p className="eyebrow">The journey</p>
            <h2 className="mt-2 font-display text-3xl font-medium">
              A little about this trail.
            </h2>
            <p className="mt-4 max-w-3xl text-[15px] leading-8 text-ink/65">
              {trek.description} Every day brings a new landscape, a warmer
              welcome, and another reason to slow down and look around.
            </p>
          </div>
          <div className="border-t border-ink/10 py-8">
            <p className="eyebrow">The good bits</p>
            <h2 className="mt-2 font-display text-2xl font-medium">
              What you’ll remember.
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {trek.highlights.map((item) => (
                <p
                  key={item}
                  className="flex items-start gap-3 text-sm leading-6 text-ink/70"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest/10 text-forest">
                    <Check size={13} />
                  </span>
                  {item}
                </p>
              ))}
            </div>
          </div>
          <div className="border-t border-ink/10 py-8">
            <p className="eyebrow">Day by day</p>
            <h2 className="mt-2 font-display text-2xl font-medium">
              The itinerary.
            </h2>
            <div className="mt-6">
              {trek.itinerary.map((item, index) => (
                <details
                  key={item}
                  className="group border-b border-ink/[.08] py-4"
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-semibold text-forest">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-sm font-semibold">{item}</span>
                    <span className="text-lg text-moss transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="ml-[52px] mt-3 max-w-2xl text-sm leading-6 text-ink/55">
                    Take in the changing landscape at a comfortable pace, with
                    time to connect with your guide and the communities along
                    the trail.
                  </p>
                </details>
              ))}
            </div>
          </div>
          <div className="border-t border-ink/10 py-8">
            <p className="eyebrow">A note from fellow trekkers</p>
            <h2 className="mt-2 font-display text-2xl font-medium">
              Stories from the trail.
            </h2>
            <div className="mt-5 rounded-2xl bg-cream p-6">
              <p className="text-amber-500">★★★★★</p>
              <p className="mt-3 font-display text-lg leading-7">
                “Our guide made the mountains feel like home. The whole trip was
                more than we hoped for.”
              </p>
              <p className="mt-4 text-xs text-ink/55">
                Maya K. · {trek.name} · Verified trekker
              </p>
            </div>
          </div>
        </div>
        <aside className="h-fit rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_12px_40px_rgba(27,52,40,.07)] lg:sticky lg:top-24">
          <p className="text-sm text-ink/55">An adventure from</p>
          <p className="mt-1 font-display text-3xl font-semibold text-forest">
            ${formatPrice(trek.price)}{" "}
            <span className="font-sans text-sm font-normal text-ink/50">
              / person
            </span>
          </p>
          <p className="mt-2 text-xs text-ink/50">
            Small groups · Local guides · No hidden fees
          </p>
          <div className="my-5 border-t border-ink/10" />
          <div className="grid gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/55">Duration</span>
              <span>{trek.days} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/55">Difficulty</span>
              <span>{trek.difficulty}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/55">Max elevation</span>
              <span>{trek.elevation}</span>
            </div>
          </div>
          <Link
            to={`/booking/${trek.slug}`}
            className="button-dark mt-6 w-full"
          >
            Check availability <ArrowRight size={16} />
          </Link>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-ink/50">
            <ShieldCheck size={14} /> Free cancellation up to 30 days before
          </p>
          <div className="mt-6 rounded-xl bg-cream p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Users size={16} className="text-forest" /> A small group, by
              design
            </p>
            <p className="mt-2 text-xs leading-5 text-ink/55">
              Just 2–10 travelers, so the trail feels like yours.
            </p>
          </div>
        </aside>
      </section>
      {related.length > 0 && (
        <section className="bg-cream">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
            <h2 className="font-display text-3xl font-medium">
              More trails to fall for.
            </h2>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <TrekCard
                  key={item.slug}
                  trek={item}
                  saved={wishlist.includes(item.slug)}
                  onToggleSave={toggleWishlist}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
