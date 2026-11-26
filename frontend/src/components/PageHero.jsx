export function PageHero({ eyebrow, title, description, image, compact = false }) {
  return <section className={`page-hero relative overflow-hidden ${compact ? 'min-h-[300px]' : 'min-h-[390px]'} flex items-end`}>
    <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-[#102820]/80 via-[#102820]/45 to-transparent" />
    <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-12 pt-28 text-white sm:px-8 md:pb-16"><p className="eyebrow-light">{eyebrow}</p><h1 className="mt-3 max-w-[740px] font-display text-[42px] font-medium leading-[1.08] tracking-[-.03em] sm:text-[55px] md:text-[64px]">{title}</h1>{description && <p className="mt-4 max-w-[610px] text-[15px] leading-7 text-white/80 sm:text-base">{description}</p>}</div>
  </section>
}
