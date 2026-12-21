'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SearchBarWrapper from '@/components/shared/SearchBarWrapper';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type HeroSlide = { title: string; subtitle: string; ctaText: string; ctaLink: string; image: string };

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const items = slides.length ? slides : [{ title: 'Smart tech, checked properly.', subtitle: 'Every device gets a clear grade, hardware check, and upfront price.', ctaText: 'Shop inspected devices', ctaLink: '/products', image: '' }];
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % items.length), 6000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const slide = items[active];

  return (
    <section className="relative min-h-[484px] md:min-h-[539px] pt-20 pb-8 md:pt-24 md:pb-10 overflow-hidden bg-neutral-950 text-white border-b border-neutral-800 flex items-center">
      <img key={active} src={slide.image || '/assets/seedhatech-hero-banner.png'} alt="SeedhaTech inspected gadgets being bought and sold" className="absolute inset-0 w-full h-full object-cover animate-hero-pan" />
      <div className="absolute inset-0 bg-neutral-950/20" />
      <div className="absolute inset-y-0 left-0 w-full lg:w-3/5 bg-gradient-to-b lg:bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-transparent" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
        <div className="space-y-3 md:space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-600 text-neutral-950 text-[10px] font-bold uppercase tracking-wider"><span className="h-1.5 w-1.5 rounded-full bg-neutral-950" />Inspected in Delhi NCR</div>
          <p className="font-mono text-xs text-primary-500 uppercase tracking-widest">Seedhi Deal. Smart Tech.</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[0.98]">{slide.title || 'Smart tech, checked properly.'}</h2>
          <p className="text-sm md:text-base text-neutral-300 font-medium leading-relaxed">{slide.subtitle || 'Inspected pre-owned smartphones, gaming consoles and cameras. Clear grades, clean pricing, no marketplace noise.'}</p>
          <div className="max-w-md"><SearchBarWrapper /></div>
          <div className="flex flex-wrap items-center gap-3"><Link href={slide.ctaLink || '/products'} className="btn-accent px-6 py-2.5 text-xs font-bold">{slide.ctaText || 'Shop inspected devices'}</Link><Link href="/vendor" className="border border-neutral-700 text-white px-6 py-2.5 rounded text-xs font-bold hover:border-primary-500 hover:text-primary-500">Sell / trade-in</Link></div>
          <div className="hidden sm:flex flex-wrap gap-2">{['Smartphones', 'Gaming consoles', 'Cameras'].map((label) => <Link key={label} href="/products" className="border border-neutral-700 px-3 py-1.5 text-[10px] uppercase tracking-wider text-neutral-300 hover:border-primary-500 hover:text-primary-500">{label}</Link>)}</div>
          {items.length > 1 && (
            <div className="flex items-center gap-3" aria-label="Hero carousel controls">
              <button type="button" aria-label="Previous slide" onClick={() => setActive((current) => (current - 1 + items.length) % items.length)} className="h-9 w-9 border border-neutral-600 text-white grid place-items-center hover:border-primary-500 hover:text-primary-500">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex gap-2">
                {items.map((item, index) => (
                  <button key={`${item.title}-${index}`} type="button" aria-label={`Show slide ${index + 1}`} aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)} className={`h-2 rounded-full transition-all ${index === active ? 'w-6 bg-primary-600' : 'w-2 bg-neutral-500'}`} />
                ))}
              </div>
              <button type="button" aria-label="Next slide" onClick={() => setActive((current) => (current + 1) % items.length)} className="h-9 w-9 border border-neutral-600 text-white grid place-items-center hover:border-primary-500 hover:text-primary-500">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
