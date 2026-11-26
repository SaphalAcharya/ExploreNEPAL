import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { CatalogFeedback, useTrekCatalog } from "../data/TrekCatalogContext";
import { PageHero } from "../components/PageHero";
import { postToApi } from "../lib/api";

const fieldClass =
  "mt-2 w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-ink/35 focus:border-forest focus:ring-2 focus:ring-forest/10";
const labelClass = "block text-sm font-medium text-ink/80";

export function Contact() {
  const { treks } = useTrekCatalog();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setSubmitting(true);
    setSubmitError("");
    try {
      await postToApi("/contact-messages/", {
        ...values,
        interest: values.interest || null,
      });
      setSubmitted(true);
      form.reset();
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <PageHero
        compact
        eyebrow="We’re right here"
        title="Let’s talk mountains."
        description="Questions, big ideas, or just a hello — we’d love to hear what you’re dreaming up."
        image="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2000&q=85"
      />
      <section className="mx-auto grid max-w-[1160px] gap-12 px-5 py-14 sm:px-8 md:grid-cols-[.8fr_1.2fr] md:gap-20 md:py-20">
        <div>
          <p className="eyebrow">A real human will reply</p>
          <h2 className="mt-3 font-display text-3xl font-medium sm:text-[40px]">
            Tell us what’s on your mind.
          </h2>
          <p className="mt-4 text-sm leading-7 text-ink/55">
            Whether you know exactly where you want to go or you’re just
            starting to wonder, we can help you find the right trail.
          </p>
          <div className="mt-8 grid gap-5">
            <a
              href="mailto:saphalacharyya999@gmail.com"
              className="flex items-start gap-4"
            >
              <span className="rounded-full bg-cream p-3 text-forest">
                <Mail size={18} />
              </span>
              <span>
                <span className="block text-xs text-ink/45">
                  Email your query
                </span>
                <span className="mt-1 block text-sm font-medium">
                  saphalacharyya999@gmail.com
                </span>
              </span>
            </a>
            <a
              href="https://wa.me/9779876543210"
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-4"
            >
              <span className="rounded-full bg-cream p-3 text-forest">
                <MessageCircle size={18} />
              </span>
              <span>
                <span className="block text-xs text-ink/45">
                  Message on WhatsApp
                </span>
                <span className="mt-1 block text-sm font-medium">
                  +977 9876543210
                </span>
              </span>
            </a>
            <a href="tel:+9779876543210" className="flex items-start gap-4">
              <span className="rounded-full bg-cream p-3 text-forest">
                <Phone size={18} />
              </span>
              <span>
                <span className="block text-xs text-ink/45">Call us</span>
                <span className="mt-1 block text-sm font-medium">
                  +977 9876543210
                </span>
              </span>
            </a>
            <p className="flex items-start gap-4">
              <span className="rounded-full bg-cream p-3 text-forest">
                <MapPin size={18} />
              </span>
              <span>
                <span className="block text-xs text-ink/45">Find us in</span>
                <span className="mt-1 block text-sm font-medium">
                  Thamel, Kathmandu, Nepal
                </span>
              </span>
            </p>
          </div>
          <div className="mt-9 flex gap-3 rounded-xl bg-cream p-4">
            <Clock3 size={18} className="mt-0.5 shrink-0 text-forest" />
            <p className="text-xs leading-5 text-ink/60">
              <strong className="text-ink">We’re on Nepal time.</strong>
              <br />
              Usually reply within one working day (and sometimes much sooner).
            </p>
          </div>
        </div>
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-ink/10 p-6 sm:p-8"
        >
          {submitted && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              <CheckCircle2 size={17} />
              Thanks for reaching out. We’ll be in touch soon.
            </div>
          )}
          {submitError && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-800"
            >
              {submitError}
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Your name
              <input
                required
                minLength="2"
                name="name"
                autoComplete="name"
                className={fieldClass}
                placeholder="What should we call you?"
              />
            </label>
            <label className={labelClass}>
              Email address
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                className={fieldClass}
                placeholder="you@example.com"
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              What are you dreaming of?
              <select name="interest" className={fieldClass}>
                <option value="">I’m open to ideas</option>
                {treks.map((trek) => (
                  <option key={trek.slug} value={trek.slug}>
                    {trek.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Your message
              <textarea
                required
                minLength="10"
                name="message"
                rows="5"
                className={`${fieldClass} resize-y`}
                placeholder="Tell us a little about the trip you have in mind..."
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="button-dark mt-6 disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Sending…" : "Send your note"}{" "}
            <ArrowRight size={16} />
          </button>
          <p className="mt-3 text-xs text-ink/45">
            We’ll only use your details to get back to you.
          </p>
        </form>
      </section>
    </>
  );
}

export function Booking() {
  const { slug } = useParams();
  const { treks, loading, error, reload } = useTrekCatalog();
  const [travelers, setTravelers] = useState(2);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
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
  const total = trek.price * travelers;
  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(
      new FormData(event.currentTarget).entries(),
    );
    setSubmitting(true);
    setSubmitError("");
    try {
      await postToApi("/bookings/", {
        trek: slug,
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        phone: values.phone,
        preferred_start_date: values.preferredStartDate,
        travelers: Number(values.travelers),
        notes: values.notes,
      });
      setSubmitted(true);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <PageHero
        compact
        eyebrow="One step closer"
        title="Let’s make it happen."
        description="A few details and we’ll be in touch to make your Himalayan adventure yours."
        image={trek.image}
      />
      <section className="mx-auto grid max-w-[1120px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1fr_370px] md:py-16">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-ink/10 p-6 sm:p-8"
        >
          <p className="eyebrow">Your trip, your way</p>
          <h2 className="mt-2 font-display text-3xl font-medium">
            A few details to get started.
          </h2>
          {submitted && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800"
            >
              <CheckCircle2 size={18} className="mt-1 shrink-0" />
              Your trip request is ready! Our Kathmandu team will reach out
              shortly to confirm the details.
            </div>
          )}
          {submitError && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800"
            >
              {submitError}
            </div>
          )}
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              First name
              <input
                required
                name="firstName"
                autoComplete="given-name"
                className={fieldClass}
                placeholder="First name"
              />
            </label>
            <label className={labelClass}>
              Last name
              <input
                required
                name="lastName"
                autoComplete="family-name"
                className={fieldClass}
                placeholder="Last name"
              />
            </label>
            <label className={labelClass}>
              Email address
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                className={fieldClass}
                placeholder="you@example.com"
              />
            </label>
            <label className={labelClass}>
              Phone number
              <input
                required
                type="tel"
                name="phone"
                autoComplete="tel"
                className={fieldClass}
                placeholder="+1 555 000 0000"
              />
            </label>
            <label className={labelClass}>
              Preferred start date
              <input
                required
                name="preferredStartDate"
                type="date"
                min={new Date().toISOString().split("T")[0]}
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Number of travelers
              <select
                name="travelers"
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className={fieldClass}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? "traveler" : "travelers"}
                  </option>
                ))}
              </select>
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Anything else we should know? (optional)
              <textarea
                name="notes"
                rows="3"
                className={`${fieldClass} resize-y`}
                placeholder="Dietary needs, questions, or anything you’d like us to know..."
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="button-dark mt-7 w-full disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            {submitting ? "Sending request…" : "Request your trip"}{" "}
            <ArrowRight size={16} />
          </button>
          <p className="mt-3 text-xs text-ink/45">
            No payment today. We’ll confirm availability before anything is
            booked.
          </p>
        </form>
        <aside className="h-fit overflow-hidden rounded-2xl border border-ink/10 bg-white md:sticky md:top-24">
          <div className="h-48 overflow-hidden">
            <img
              src={trek.image}
              alt={trek.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-6">
            <p className="eyebrow">Your adventure</p>
            <h3 className="mt-2 font-display text-2xl font-semibold">
              {trek.name}
            </h3>
            <div className="mt-3 flex gap-3 text-xs text-ink/55">
              <span>{trek.days} days</span>
              <span>·</span>
              <span>{trek.difficulty}</span>
              <span>·</span>
              <span>{trek.region}</span>
            </div>
            <div className="my-5 border-t border-ink/10" />
            <div className="flex justify-between text-sm">
              <span className="text-ink/55">
                ${trek.price.toLocaleString()} × {travelers}{" "}
                {travelers === 1 ? "traveler" : "travelers"}
              </span>
              <span>${total.toLocaleString()}</span>
            </div>
            <div className="mt-4 flex justify-between border-t border-ink/10 pt-4">
              <span className="font-semibold">Estimated total</span>
              <span className="font-semibold text-forest">
                ${total.toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-ink/45">
              Final pricing may vary for private groups or custom requests.
            </p>
            <p className="mt-5 flex items-center gap-2 rounded-xl bg-cream p-3 text-xs leading-5 text-ink/60">
              <CheckCircle2 size={16} className="shrink-0 text-forest" /> Your
              trip is only confirmed after our team gets in touch.
            </p>
            <Link
              to={`/treks/${trek.slug}`}
              className="mt-4 block text-center text-xs font-semibold text-forest underline underline-offset-4"
            >
              View trek details
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
