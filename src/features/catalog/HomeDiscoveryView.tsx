import { AlertTriangle, PackageSearch, RefreshCw, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import type {
  CatalogViewState,
  InterestChip,
  ProductSummary,
} from '../../contracts/types';
import { FlashDealsCarousel } from './FlashDealsCarousel';
import { InterestChipBar } from './InterestChipBar';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

export interface HomeDiscoveryViewProps {
  trust_strip_slot: ReactNode;
  flash_deals: ProductSummary[];
  interest_chips: InterestChip[];
  active_chip_slug: string;
  products: ProductSummary[];
  view_state: CatalogViewState;
  has_more: boolean;
  on_select_chip: (slug: string) => void;
  on_load_more: () => void;
  on_clear_filters: () => void;
  on_retry: () => void;
  on_open_product?: (product: ProductSummary) => void;
  on_add_to_cart: (product: ProductSummary) => void;
  on_quick_view: (product: ProductSummary) => void;
  on_prefetch_product?: (slug: string) => void;
  on_view_all_deals?: () => void;
}

export function HomeDiscoveryView({
  trust_strip_slot,
  flash_deals,
  interest_chips,
  active_chip_slug,
  products,
  view_state,
  has_more,
  on_select_chip,
  on_load_more,
  on_clear_filters,
  on_retry,
  on_open_product,
  on_add_to_cart,
  on_quick_view,
  on_prefetch_product,
  on_view_all_deals,
}: HomeDiscoveryViewProps) {
  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Tira de confianza y alerta anti-phishing (slot Módulo 1) */}
      {trust_strip_slot}

      {/* Carrusel de Ofertas relámpago */}
      <FlashDealsCarousel
        deals={flash_deals}
        on_open_product={on_open_product}
        on_quick_view={on_quick_view}
        on_view_all_deals={on_view_all_deals}
      />

      {/* Bloque editorial centrado + barra de intereses + grid inferior 5 col */}
      <section aria-label="Ofertas de temporada y exploración por intereses" className="space-y-4">
        <div className="text-center space-y-1 pt-1">
          <div className="inline-flex items-center justify-center gap-1.5 text-accent-primary">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-display text-xs sm:text-sm font-extrabold tracking-wide uppercase">
              OFERTAS DE TEMPORADA
            </span>
          </div>
          <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-text-primary uppercase">
            EXPLORA TUS INTERESES
          </h1>
        </div>

        <InterestChipBar
          chips={interest_chips}
          active_slug={active_chip_slug}
          on_select_chip={on_select_chip}
        />

        {view_state === 'loading' ? (
          <div
            aria-label="Cargando productos recomendados"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
          >
            {Array.from({ length: 10 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : null}

        {view_state === 'error' ? (
          <div
            role="alert"
            className="rounded-2xl border border-border-subtle bg-surface p-8 text-center space-y-3 max-w-md mx-auto my-6"
          >
            <AlertTriangle className="w-9 h-9 text-urgency mx-auto" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-text-primary">
              No pudimos actualizar las recomendaciones
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary">
              Ocurrió una interrupción temporal de red. Intenta recargar esta sección.
            </p>
            <button
              type="button"
              onClick={on_retry}
              className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reintentar</span>
            </button>
          </div>
        ) : null}

        {view_state === 'empty' || (view_state === 'ready' && products.length === 0) ? (
          <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center space-y-3 max-w-md mx-auto my-6">
            <PackageSearch
              className="w-9 h-9 text-text-secondary mx-auto"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-bold text-text-primary">
              No hay productos para este interés
            </h2>
            <button
              type="button"
              onClick={on_clear_filters}
              className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        ) : null}

        {view_state === 'ready' && products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className={index >= 5 ? 'catalog-grid-item-perf' : undefined}
                >
                  <ProductCard
                    product={product}
                    show_description_popover={false}
                    is_last_column={(index + 1) % 5 === 0}
                    on_open_product={on_open_product}
                    on_add_to_cart={on_add_to_cart}
                    on_quick_view={on_quick_view}
                    on_prefetch_product={on_prefetch_product}
                  />
                </div>
              ))}
            </div>

            {has_more ? (
              <div className="flex justify-center pt-3">
                <button
                  type="button"
                  onClick={on_load_more}
                  className="min-h-[44px] px-7 py-2.5 rounded-full border border-border-subtle bg-surface hover:bg-surface-muted text-sm font-semibold text-text-primary transition-colors cursor-pointer shadow-xs"
                >
                  Cargar más
                </button>
              </div>
            ) : null}
          </>
        ) : null}
      </section>
    </div>
  );
}
