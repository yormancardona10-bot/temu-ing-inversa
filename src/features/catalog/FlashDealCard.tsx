import { Star } from 'lucide-react';
import type { ProductSummary } from '../../contracts/types';
import { ProductIllustrationSvg } from '../../mocks/product_svgs';
import { format_compact_count, format_cop } from '../../utils/format';

export interface FlashDealCardProps {
  product: ProductSummary;
  on_open_product?: (product: ProductSummary) => void;
  on_quick_view: (product: ProductSummary) => void;
}

function get_progress_width_class(pct: number): string {
  if (pct >= 90) return 'w-11/12';
  if (pct >= 80) return 'w-4/5';
  if (pct >= 70) return 'w-3/4';
  if (pct >= 60) return 'w-2/3';
  if (pct >= 45) return 'w-1/2';
  return 'w-2/5';
}

export function FlashDealCard({
  product,
  on_open_product,
  on_quick_view,
}: FlashDealCardProps) {
  const deal = product.flash_deal;
  const filled_stars = product.rating_x10 ? Math.round(product.rating_x10 / 10) : 0;

  return (
    <button
      type="button"
      onClick={() => (on_open_product ?? on_quick_view)(product)}
      aria-label={`Ver oferta relámpago: ${product.title}`}
      className="group w-full text-left flex flex-col gap-2 rounded-xl p-1.5 transition-shadow hover:shadow-md bg-surface cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-primary"
    >
      {/* Imagen 1:1 + tag opcional Anuncio */}
      <div className="relative aspect-square w-full rounded-lg bg-surface-muted/70 border border-border-subtle flex items-center justify-center overflow-hidden">
        <ProductIllustrationSvg
          svg_id={product.image_svg_id}
          class_name="w-24 h-24 sm:w-28 sm:h-28 transition-transform duration-200 group-hover:scale-105"
        />
        {product.is_ad ? (
          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-surface/90 border border-border-subtle text-[10px] font-medium text-text-secondary leading-none">
            Anuncio
          </span>
        ) : null}
      </div>

      {/* Precio naranja negrita + tachado + ventas (sin título ni botón carrito) */}
      <div className="space-y-1 px-0.5">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-sm sm:text-base font-extrabold text-accent-primary whitespace-nowrap tabular-nums">
            {format_cop(product.price_cop)}
          </span>
          {product.original_price_cop !== null ? (
            <span className="text-[11px] line-through text-price-muted whitespace-nowrap tabular-nums">
              {format_cop(product.original_price_cop)}
            </span>
          ) : null}
        </div>

        <p className="text-[11px] text-text-secondary tabular-nums">
          {format_compact_count(product.social_proof_count)} ventas
        </p>

        {/* Barra de progreso de oferta o micro-texto temporal */}
        {deal ? (
          <div className="space-y-1 pt-0.5">
            <div
              aria-hidden="true"
              className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden"
            >
              <div
                className={`h-full rounded-full bg-flash-red ${get_progress_width_class(
                  deal.progress_pct,
                )}`}
              />
            </div>
            <p className="text-[11px] font-semibold text-flash-red leading-tight truncate">
              {deal.discount_label}
            </p>
          </div>
        ) : null}

        {/* Fila opcional de estrellas + conteo */}
        {product.rating_x10 !== null ? (
          <div className="flex items-center gap-1 pt-0.5">
            <div className="flex items-center gap-0.5 text-accent-primary" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3 h-3 ${
                    idx < filled_stars ? 'fill-current' : 'text-border-subtle'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-text-secondary tabular-nums">
              ({format_compact_count(product.reviews_count)})
            </span>
          </div>
        ) : null}
      </div>
    </button>
  );
}
