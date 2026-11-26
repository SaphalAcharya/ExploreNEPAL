import { ArrowRight, Compass, Heart, Leaf, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { team } from "../data/siteContent";
import { PageHero } from "../components/PageHero";

export function About() {
  const values = [
    {
      icon: Compass,
      title: "Curiosity first",
      text: "Come with questions. Leave with a deeper connection to this place.",
    },
    {
      icon: Heart,
      title: "People matter",
      text: "Our local team and the communities we visit are at the heart of every trip.",
    },
    {
      icon: Leaf,
      title: "Leave it better",
      text: "We tread lightly, support local businesses, and give back to our trail communities.",
    },
    {
      icon: ShieldCheck,
      title: "Care, always",
      text: "Thoughtful pacing, experienced guides, and your well-being come first.",
    },
  ];
  return (
    <>
      <PageHero
        eyebrow="A little about us"
        title="Nepal is home. The mountains are our happy place."
        description="We’re a small, locally rooted team making room for the kind of travel that stays with you."
        image="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=2200&q=85"
      />
      <section className="mx-auto grid max-w-[1120px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:items-center md:gap-20 md:py-24">
        <div className="relative min-h-[420px] overflow-hidden rounded-[20px]">
          <img
            src="https://images.unsplash.com/photo-1527489377706-5bf97e608852?auto=format&fit=crop&w=1100&q=85"
            alt="Travelers exploring a mountain landscape"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div>
          <p className="eyebrow">Not just a trek</p>
          <h2 className="mt-3 font-display text-[36px] font-medium leading-tight sm:text-[44px]">
            The best journeys make you feel a little more human.
          </h2>
          <p className="mt-5 text-[15px] leading-8 text-ink/60">
            Explore Nepal started with a simple idea: the best way to experience
            this extraordinary place is alongside the people who call it home.
            We’re guides, hosts, and mountain people first. Every trip is shaped
            by the landscapes we love and the communities that welcome us in.
          </p>
          <p className="mt-4 text-[15px] leading-8 text-ink/60">
            We keep groups small, move at a thoughtful pace, and leave the trail
            a little better than we found it. That’s not a slogan — it’s how
            we’ve always traveled.
          </p>
          <p className="mt-6 font-display text-xl italic text-forest">
            “The mountains give us so much. We’re here to give a little back.”
          </p>
        </div>
      </section>
      <section className="bg-cream">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 md:py-20">
          <div className="mx-auto max-w-xl text-center">
            <p className="eyebrow">What we believe</p>
            <h2 className="mt-3 font-display text-3xl font-medium sm:text-[40px]">
              Good travel changes the way we see things.
            </h2>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <article key={title} className="border-t border-ink/15 pt-5">
                <Icon size={22} className="text-forest" />
                <h3 className="mt-4 font-display text-xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink/55">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 md:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Your people on the trail</p>
            <h2 className="mt-3 font-display text-3xl font-medium sm:text-[40px]">
              A good guide changes everything.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-ink/55">
            Meet a few of the warm, brilliant humans who make your time in Nepal
            feel like time with friends.
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {team.map((member) => (
            <article key={member.name}>
              <div className="aspect-[.95/1] overflow-hidden rounded-[18px] bg-cream">
                <img
                  src={member.image}
                  alt={member.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold">
                {member.name}
              </h3>
              <p className="mt-1 text-sm text-ink/55">{member.role}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-forest px-5 py-16 text-center text-white sm:px-8">
        <p className="eyebrow-light">Come say hello</p>
        <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-medium sm:text-[40px]">
          The next story could be yours.
        </h2>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-forest transition hover:bg-sand"
        >
          Talk to our team <ArrowRight size={15} />
        </Link>
      </section>
    </>
  );
}
