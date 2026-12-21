import { useEffect, useRef } from 'react';
import {
  Award,
  Clock,
  Eye,
  Flame,
  Plus,
  ShoppingCart,
  Sprout,
  Star,
  Store,
} from 'lucide-react';
import type { ProductSummary } from '../../contracts/types';
import { ProductIllustrationSvg } from '../../mocks/product_svgs';
import { format_compact_count, format_cop } from '../../utils/format';

export interface ProductCardProps {
  product: ProductSummary;
  show_description_popover?: boolean;
  is_last_column?: boolean;
  on_open_product?: (product: ProductSummary) => void;
  on_add_to_cart: (product: ProductSummary) => void;
  on_quick_view: (product: ProductSummary) => void;
  on_prefetch_product?: (slug: string) => void;
}

export function ProductCard({
  product,
  show_description_popover = false,
  is_last_column = false,
  on_open_product,
  on_add_to_cart,
  on_quick_view,
  on_prefetch_product,
}: ProductCardProps) {
  const prefetch_timer_ref = useRef<number | null>(null);
  const filled_stars = product.rating_x10 ? Math.round(product.rating_x10 / 10) : 0;
  const social_label =
    product.social_proof_kind === 'views' ? 'vistas' : 'ventas';

  const cancel_prefetch = () => {
    if (prefetch_timer_ref.current !== null) {
      window.clearTimeout(prefetch_timer_ref.current);
      prefetch_timer_ref.current = null;
    }
  };

  const schedule_prefetch = () => {
    if (!on_prefetch_product) return;
    cancel_prefetch();
    prefetch_timer_ref.current = window.setTimeout(() => {
      prefetch_timer_ref.current = null;
      on_prefetch_product(product.slug);
    }, 130);
  };

  useEffect(() => {
    return () => {
      if (prefetch_timer_ref.current !== null) {
        window.clearTimeout(prefetch_timer_ref.current);
      }
    };
  }, []);

  return (
    <article
      onMouseEnter={schedule_prefetch}
      onMouseLeave={cancel_prefetch}
      onFocus={schedule_prefetch}
      onBlur={cancel_prefetch}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch' && on_prefetch_product) {
          cancel_prefetch();
          on_prefetch_product(product.slug);
        }
      }}
      className="group relative rounded-xl border border-border-subtle bg-surface p-2 flex flex-col gap-2 transition-shadow duration-200 hover:shadow-[var(--shadow-card-hover)] hover:border-text-secondary/40"
    >
      {/* Popover flotante de descripción extendida (Lo nuevo) con flip automático en última columna */}
      {show_description_popover && product.short_description ? (
        <div
          aria-hidden="true"
          className={`hidden lg:group-hover:block lg:group-focus-within:block absolute top-2 z-30 w-[256px] rounded-xl bg-surface text-text-primary border border-border-subtle shadow-2xl p-3.5 pointer-events-none ${
            is_last_column ? 'right-full mr-2' : 'left-full ml-2'
          }`}
        >
          <p className="text-xs font-bold text-text-primary mb-1.5 line-clamp-2">
            {product.title}
          </p>
          <p className="text-[11px] leading-relaxed text-text-secondary line-clamp-6">
            {product.short_description}
          </p>
          {product.brand_name ? (
            <p className="mt-2 pt-2 border-t border-border-subtle text-[11px] font-medium text-text-primary">
              Marca: {product.brand_name}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Imagen 1:1 + badges + hover Vista rápida */}
      <div className="relative aspect-square w-full rounded-lg bg-surface-muted/60 border border-border-subtle overflow-hidden flex items-center justify-center">
        <button
          type="button"
          onClick={() => (on_open_product ?? on_quick_view)(product)}
          aria-label={`Ver ficha completa de ${product.title}`}
          className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent-primary"
        >
          <ProductIllustrationSvg
            svg_id={product.image_svg_id}
            class_name="w-24 h-24 sm:w-28 sm:h-28 transition-transform duration-200 group-hover:scale-105"
          />
        </button>

        {product.shipping_origin === 'local' ? (
          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-badge-local-bg text-badge-local-fg text-[10px] font-bold leading-none pointer-events-none">
            Local
          </span>
        ) : null}

        {product.is_ad ? (
          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-surface/90 border border-border-subtle text-[10px] font-medium text-text-secondary leading-none pointer-events-none">
            Anuncio
          </span>
        ) : null}

        {product.pack_badge ? (
          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-surface/95 border border-border-subtle text-[10px] font-bold text-text-primary leading-none tabular-nums pointer-events-none">
            {product.pack_badge}
          </span>
        ) : null}

        {/* Pill flotante Vista rápida en escritorio */}
        <button
          type="button"
          onClick={() => on_quick_view(product)}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/95 text-text-primary border border-border-subtle shadow-md text-[11px] font-semibold absolute bottom-2.5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 whitespace-nowrap cursor-pointer hover:bg-surface"
        >
          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Vista rápida</span>
        </button>
      </div>

      {/* Cuerpo de ficha */}
      <div className="flex-1 flex flex-col gap-1.5 px-0.5 pb-0.5">
        {/* Fila 1: promo_tag + título 1 línea */}
        <button
          type="button"
          onClick={() => (on_open_product ?? on_quick_view)(product)}
          className="text-left cursor-pointer"
        >
          <h3 className="text-xs sm:text-[13px] font-medium text-text-primary leading-snug line-clamp-1">
            {product.promo_tag ? (
              <span className="inline-block px-1.5 py-0.5 mr-1.5 rounded bg-flash-red text-on-dark text-[10px] font-bold align-middle leading-none">
                {product.promo_tag}
              </span>
            ) : null}
            <span className="align-middle">{product.title}</span>
          </h3>
        </button>

        {/* Fila 2: Precio COP + tachado + prueba social + botón inline [🛒+] */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="min-w-0 flex flex-col gap-0.5">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span
                className={`text-sm sm:text-base font-extrabold whitespace-nowrap tabular-nums ${
                  product.promo_tag ? 'text-urgency' : 'text-text-primary'
                }`}
              >
                {format_cop(product.price_cop)}
              </span>
              {product.original_price_cop !== null ? (
                <span className="text-[11px] line-through text-price-muted whitespace-nowrap tabular-nums">
                  {format_cop(product.original_price_cop)}
                </span>
              ) : null}
            </div>

            <div className="inline-flex items-center gap-1 text-[11px] text-text-secondary tabular-nums">
              <Flame className="w-3 h-3 text-accent-primary shrink-0" aria-hidden="true" />
              <span className="truncate">
                {format_compact_count(product.social_proof_count)} {social_label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => on_add_to_cart(product)}
            aria-label={`Agregar ${product.title} al carrito`}
            title="Agregar al carrito"
            className="min-w-[38px] min-h-[34px] sm:min-w-[36px] sm:min-h-[32px] px-2 py-1 rounded-full border border-border-subtle bg-surface text-text-primary hover:bg-accent-primary hover:text-on-accent hover:border-accent-primary transition-colors inline-flex items-center justify-center gap-0.5 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-primary"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Filas condicionales inferiores */}
        <div className="space-y-1 text-[11px] leading-tight pt-0.5">
          {product.stock_urgency_label ? (
            <p className="inline-flex items-center gap-1 font-semibold text-urgency">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{product.stock_urgency_label}</span>
            </p>
          ) : null}

          {product.ranking_badge ? (
            <p className="text-[10px] font-bold tracking-tight text-trust-green uppercase truncate">
              {product.ranking_badge.kind === 'best_seller'
                ? 'ARTÍCULO MÁS VENDIDO'
                : 'MEJOR CALIFICADO'}{' '}
              <span className="normal-case font-medium text-text-secondary">
                en {product.ranking_badge.category_label}
              </span>
            </p>
          ) : null}

          {product.rating_x10 !== null ? (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 text-text-primary" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-3 h-3 ${
                      idx < filled_stars ? 'fill-current' : 'text-border-subtle'
                    }`}
                  />
                ))}
              </div>
              <span className="text-text-secondary tabular-nums">
                ({format_compact_count(product.reviews_count)})
              </span>
            </div>
          ) : null}

          {product.brand_name ? (
            <p className="text-text-secondary truncate">
              Marca: <span className="text-text-primary font-medium">{product.brand_name}</span>
            </p>
          ) : null}

          {product.seller_tier === 'star_seller' ? (
            <p className="inline-flex items-center gap-1 font-semibold text-seller-star">
              <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Vendedor estrella</span>
            </p>
          ) : null}

          {product.seller_tier === 'repeat_customers' ? (
            <p className="inline-flex items-center gap-1 font-medium text-text-secondary">
              <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Tienda con clientes frecuentes</span>
            </p>
          ) : null}

          {product.seller_tier === 'new_seller' ? (
            <p className="inline-flex items-center gap-1 font-medium text-trust-green">
              <Sprout className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Comenzó a vender recientemente</span>
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
