import { AlertTriangle, PackageSearch, RefreshCw } from 'lucide-react';
import type {
  CatalogViewState,
  ChannelKey,
  FeedSortKey,
  InterestChip,
  ProductSummary,
  SortOption,
} from '../../contracts/types';
import { InterestChipBar } from './InterestChipBar';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

export interface ChannelGridPageProps {
  channel: Extract<ChannelKey, 'best_sellers' | 'top_rated' | 'new_in'>;
  title: string;
  subtitle: string;
  products: ProductSummary[];
  view_state: CatalogViewState;
  chips: InterestChip[];
  active_chip_slug: string;
  sort_key: FeedSortKey;
  sort_options: SortOption[];
  has_more: boolean;
  on_select_chip: (slug: string) => void;
  on_change_sort: (sort: FeedSortKey) => void;
  on_load_more: () => void;
  on_clear_filters: () => void;
  on_retry: () => void;
  on_open_product?: (product: ProductSummary) => void;
  on_add_to_cart: (product: ProductSummary) => void;
  on_quick_view: (product: ProductSummary) => void;
  on_prefetch_product?: (slug: string) => void;
}

export function ChannelGridPage({
  channel,
  title,
  subtitle,
  products,
  view_state,
  chips,
  active_chip_slug,
  sort_key,
  sort_options,
  has_more,
  on_select_chip,
  on_change_sort,
  on_load_more,
  on_clear_filters,
  on_retry,
  on_open_product,
  on_add_to_cart,
  on_quick_view,
  on_prefetch_product,
}: ChannelGridPageProps) {
  const show_description_popover = channel === 'new_in';

  return (
    <section aria-label={title} className="space-y-5">
      {/* Encabezado limpio del canal */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-border-subtle">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-text-primary">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            {subtitle}
          </p>
        </div>
        <span className="text-xs font-medium text-text-secondary tabular-nums">
          {view_state === 'ready'
            ? `${products.length} artículos disponibles`
            : 'Actualizando catálogo'}
        </span>
      </div>

      {/* Barra de chips y selector de ordenamiento */}
      <InterestChipBar
        chips={chips}
        active_slug={active_chip_slug}
        on_select_chip={on_select_chip}
        show_sort_controls={channel === 'best_sellers' || channel === 'top_rated'}
        sort_key={sort_key}
        sort_options={sort_options}
        on_change_sort={on_change_sort}
      />

      {/* Estado de carga */}
      {view_state === 'loading' ? (
        <div
          aria-label="Cargando productos"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : null}

      {/* Estado de error */}
      {view_state === 'error' ? (
        <div
          role="alert"
          className="rounded-2xl border border-border-subtle bg-surface p-8 text-center space-y-3 max-w-md mx-auto my-8"
        >
          <AlertTriangle
            className="w-9 h-9 text-urgency mx-auto"
            aria-hidden="true"
          />
          <h2 className="font-display text-base font-bold text-text-primary">
            Conexión lenta al cargar el canal
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            No logramos completar la consulta del catálogo en este momento. Verifica tu red e inténtalo nuevamente.
          </p>
          <button
            type="button"
            onClick={on_retry}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Reintentar</span>
          </button>
        </div>
      ) : null}

      {/* Estado vacío */}
      {view_state === 'empty' || (view_state === 'ready' && products.length === 0) ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center space-y-3 max-w-md mx-auto my-8">
          <PackageSearch
            className="w-9 h-9 text-text-secondary mx-auto"
            aria-hidden="true"
          />
          <h2 className="font-display text-base font-bold text-text-primary">
            Sin resultados para este filtro
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            Prueba otra categoría o limpia los filtros activos para volver a ver todo el catálogo del canal.
          </p>
          <button
            type="button"
            onClick={on_clear_filters}
            className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      ) : null}

      {/* Grid principal 5 cols escritorio / 3 md / 2 móvil */}
      {view_state === 'ready' && products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {products.map((product, index) => (
              <div
                key={product.id}
                className={
                  !show_description_popover && index >= 5
                    ? 'catalog-grid-item-perf'
                    : undefined
                }
              >
                <ProductCard
                  product={product}
                  show_description_popover={show_description_popover}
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
  );
}
