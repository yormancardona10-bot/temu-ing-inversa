import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Zap } from 'lucide-react';
import type { ProductSummary } from '../../contracts/types';
import { FlashDealCard } from './FlashDealCard';

export interface FlashDealsCarouselProps {
  deals: ProductSummary[];
  on_open_product?: (product: ProductSummary) => void;
  on_quick_view: (product: ProductSummary) => void;
  on_view_all_deals?: () => void;
}

export function FlashDealsCarousel({
  deals,
  on_open_product,
  on_quick_view,
  on_view_all_deals,
}: FlashDealsCarouselProps) {
  const track_ref = useRef<HTMLDivElement | null>(null);
  const [can_scroll_left, set_can_scroll_left] = useState(false);
  const [can_scroll_right, set_can_scroll_right] = useState(deals.length > 5);

  const update_scroll_state = useCallback(() => {
    const el = track_ref.current;
    if (!el) return;
    set_can_scroll_left(el.scrollLeft > 12);
    set_can_scroll_right(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);
  }, []);

  useEffect(() => {
    update_scroll_state();
    window.addEventListener('resize', update_scroll_state);
    return () => window.removeEventListener('resize', update_scroll_state);
  }, [update_scroll_state, deals.length]);

  const scroll_by_step = (direction: 'left' | 'right') => {
    const el = track_ref.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  if (deals.length === 0) return null;

  return (
    <section
      aria-label="Ofertas relámpago"
      className="space-y-3"
    >
      {/* Cabecera roja redondeada */}
      <button
        type="button"
        onClick={() => on_view_all_deals?.()}
        className="w-full rounded-xl bg-flash-red text-on-dark px-4 py-2.5 flex items-center justify-between gap-3 hover:opacity-95 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
      >
        <Sparkles className="w-4 h-4 opacity-80 shrink-0 hidden sm:block" aria-hidden="true" />

        <div className="flex-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-center">
          <span className="inline-flex items-center gap-1.5 font-display text-sm sm:text-base font-extrabold tracking-tight">
            <Zap className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
            <span>Ofertas relámpago</span>
          </span>
          <span className="inline-flex items-center gap-0.5 text-xs sm:text-sm font-medium opacity-95">
            <span>Ofertas por tiempo limitado</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </span>
        </div>

        <Sparkles className="w-4 h-4 opacity-80 shrink-0 hidden sm:block" aria-hidden="true" />
      </button>

      {/* Carrusel horizontal de 5 tarjetas visibles en escritorio */}
      <div className="relative">
        <div
          ref={track_ref}
          onScroll={update_scroll_state}
          className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth py-1"
        >
          {deals.map((deal) => (
            <div
              key={deal.id}
              className="w-[46%] sm:w-[31%] md:w-[24%] lg:w-[calc((100%-64px)/5)] shrink-0 snap-start"
            >
              <FlashDealCard
                product={deal}
                on_open_product={on_open_product}
                on_quick_view={on_quick_view}
              />
            </div>
          ))}
        </div>

        {can_scroll_left ? (
          <button
            type="button"
            onClick={() => scroll_by_step('left')}
            aria-label="Ofertas anteriores"
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface text-text-primary border border-border-subtle shadow-lg absolute left-2 top-1/2 -translate-y-1/2 hover:bg-surface-muted transition-colors cursor-pointer z-10"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : null}

        {can_scroll_right ? (
          <button
            type="button"
            onClick={() => scroll_by_step('right')}
            aria-label="Siguientes ofertas"
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface text-text-primary border border-border-subtle shadow-lg absolute right-2 top-1/2 -translate-y-1/2 hover:bg-surface-muted transition-colors cursor-pointer z-10"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </section>
  );
}
