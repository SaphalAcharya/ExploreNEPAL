import { useState } from "react";
import { ArrowRight, Github, Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import { postToApi } from "../lib/api";
import logoMark from "../assets/explore-nepal-logo.svg";

export function Footer() {
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterError, setNewsletterError] = useState("");
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    setNewsletterSubmitting(true);
    setNewsletterMessage("");
    setNewsletterError("");
    try {
      const result = await postToApi("/newsletter-subscriptions/", { email });
      setNewsletterMessage(result.detail);
      form.reset();
    } catch (error) {
      setNewsletterError(error.message);
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  return (
    <footer className="bg-forest text-white">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 md:py-[72px]">
        <div className="grid gap-12 border-b border-white/15 pb-12 md:grid-cols-[1.4fr_.8fr_.8fr_1.2fr] md:gap-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img src={logoMark} alt="" className="h-11 w-11" />
              <span className="font-display text-xl font-semibold">
                explore nepal
              </span>
            </Link>
            <p className="mt-5 max-w-[270px] text-sm leading-7 text-white/65">
              The mountains are calling. We’ll help you find your way there —
              thoughtfully, safely, and with a little more wonder.
            </p>
          </div>
          <div>
            <p className="footer-title">Explore</p>
            <div className="mt-5 grid gap-3 text-sm text-white/70">
              <Link to="/destinations" className="footer-link">
                Destinations
              </Link>
              <Link to="/packages" className="footer-link">
                Trek packages
              </Link>
              <Link to="/about" className="footer-link">
                Our story
              </Link>
              <Link to="/contact" className="footer-link">
                Get in touch
              </Link>
            </div>
          </div>
          <div>
            <p className="footer-title">Popular treks</p>
            <div className="mt-5 grid gap-3 text-sm text-white/70">
              <Link to="/treks/everest-base-camp" className="footer-link">
                Everest Base Camp
              </Link>
              <Link to="/treks/annapurna-circuit" className="footer-link">
                Annapurna Circuit
              </Link>
              <Link to="/treks/mardi-himal" className="footer-link">
                Mardi Himal
              </Link>
              <Link to="/treks/upper-mustang" className="footer-link">
                Upper Mustang
              </Link>
            </div>
          </div>
          <div>
            <p className="footer-title">A little inspiration</p>
            <p className="mt-5 text-sm leading-6 text-white/65">
              Good stories, trail notes, and the occasional mountain postcard.
            </p>
            <form className="mt-4 flex border-b border-white/30 pb-2" onSubmit={handleNewsletterSubmit}>
              <input
                required
                type="email"
                name="email"
                placeholder="Your email address"
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/50"
                aria-label="Email for newsletter"
              />
              <button
                type="submit"
                disabled={newsletterSubmitting}
                aria-label="Subscribe"
                className="text-white transition hover:text-sand disabled:opacity-50"
              >
                <ArrowRight size={19} />
              </button>
            </form>
            {newsletterMessage && <p role="status" className="mt-2 text-xs text-white/75">{newsletterMessage}</p>}
            {newsletterError && <p role="alert" className="mt-2 text-xs text-red-200">{newsletterError}</p>}
          </div>
        </div>
        <div className="flex flex-col gap-4 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} Explore Nepal. Made with care in
            Kathmandu.
          </span>
          <div className="flex items-center gap-5">
            <span>Small groups · Local guides · Lasting impact</span>
            <a
              href="https://github.com/SaphalAcharya"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="transition hover:text-white"
            >
              <Github size={16} />
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="transition hover:text-white"
            >
              <Instagram size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
