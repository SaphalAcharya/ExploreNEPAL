export function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  return <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-[640px]`}>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 className="mt-3 font-display text-[34px] font-medium leading-[1.14] tracking-[-.025em] text-ink sm:text-[42px]">{title}</h2>{description && <p className="mt-4 text-[15px] leading-7 text-ink/60">{description}</p>}
  </div>
}
