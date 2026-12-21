import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Lock,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sprout,
  Star,
  Store,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import type {
  BundleTier,
  CalculateBundleUnitPriceFn,
  ProductDetail,
  ProductSummary,
  ProductVariantOption,
} from '../../contracts/types';
import {
  format_compact_count,
  format_cop,
} from '../../utils/format';
import { ProductCard } from '../catalog';
import { BundleTierSelector } from './BundleTierSelector';
import { ProductGallery } from './ProductGallery';
import { ReviewsSection } from './ReviewsSection';
import { VariantPicker } from './VariantPicker';

export interface PdpAddToCartPayload {
  product: ProductDetail;
  selected_variants: ProductVariantOption[];
  selected_bundle_tier: BundleTier;
}

export interface ProductDetailViewProps {
  product: ProductDetail;
  category_label: string;
  recommendations: ProductSummary[];
  calculate_bundle_unit_price?: CalculateBundleUnitPriceFn;
  on_back: () => void;
  on_navigate_home: () => void;
  on_navigate_category: (category_slug: string) => void;
  on_add_to_cart: (payload: PdpAddToCartPayload) => void;
  on_buy_now: (payload: PdpAddToCartPayload) => void;
  on_open_product?: (product: ProductSummary) => void;
  on_quick_view_recommendation: (product: ProductSummary) => void;
  on_add_recommendation_to_cart: (product: ProductSummary) => void;
  on_prefetch_product?: (slug: string) => void;
  on_open_escrow_info?: () => void;
  on_toggle_review_helpful?: (review_id: string, next_helpful: boolean) => void;
}

const DEFAULT_DISCOUNT_BY_QTY: Record<number, number> = {
  1: 0,
  2: 8,
  3: 15,
};

function get_default_variants_by_group(
  variants: ProductVariantOption[],
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const option of variants) {
    if (!map[option.group_label] && option.in_stock && option.stock_remaining > 0) {
      map[option.group_label] = option.id;
    }
  }
  return map;
}

export function ProductDetailView({
  product,
  category_label,
  recommendations,
  calculate_bundle_unit_price,
  on_back,
  on_navigate_home,
  on_navigate_category,
  on_add_to_cart,
  on_buy_now,
  on_open_product,
  on_quick_view_recommendation,
  on_add_recommendation_to_cart,
  on_prefetch_product,
  on_open_escrow_info,
  on_toggle_review_helpful,
}: ProductDetailViewProps) {
  const [selected_by_group, set_selected_by_group] = useState<
    Record<string, string>
  >(() => get_default_variants_by_group(product.variants));
  const [selected_tier_id, set_selected_tier_id] = useState<string>(
    () => product.bundle_tiers[0]?.id ?? 'tier-1',
  );
  const [active_gallery_index, set_active_gallery_index] = useState(0);

  useEffect(() => {
    set_selected_by_group(get_default_variants_by_group(product.variants));
    set_selected_tier_id(product.bundle_tiers[0]?.id ?? 'tier-1');
    set_active_gallery_index(0);
  }, [product.slug, product.variants, product.bundle_tiers]);

  const active_tier: BundleTier = useMemo(() => {
    const raw_tier =
      product.bundle_tiers.find((tier) => tier.id === selected_tier_id) ??
      product.bundle_tiers[0] ?? {
        id: 'tier-1',
        quantity: 1,
        label: '1 unidad',
        unit_price_cop: product.price_cop,
        total_price_cop: product.price_cop,
        savings_cop: 0,
      };

    if (!calculate_bundle_unit_price) {
      return raw_tier;
    }

    const calc = calculate_bundle_unit_price(
      product.price_cop,
      raw_tier.quantity,
      DEFAULT_DISCOUNT_BY_QTY[raw_tier.quantity] ?? 0,
    );
    return {
      ...raw_tier,
      unit_price_cop: calc.unit_price_cop,
      total_price_cop: calc.total_price_cop,
      savings_cop: calc.savings_cop,
    };
  }, [
    calculate_bundle_unit_price,
    product.bundle_tiers,
    product.price_cop,
    selected_tier_id,
  ]);

  const selected_variants = useMemo(
    () =>
      Object.entries(selected_by_group)
        .map(([group, id]) =>
          product.variants.find(
            (opt) => opt.group_label === group && opt.id === id,
          ),
        )
        .filter((opt): opt is ProductVariantOption => Boolean(opt)),
    [product.variants, selected_by_group],
  );

  const handle_select_variant = (
    group_label: string,
    variant: ProductVariantOption,
  ) => {
    set_selected_by_group((prev) => ({
      ...prev,
      [group_label]: variant.id,
    }));
  };

  const build_payload = (): PdpAddToCartPayload => ({
    product,
    selected_variants,
    selected_bundle_tier: active_tier,
  });

  const rounded_stars = product.rating_x10
    ? Math.round(product.rating_x10 / 10)
    : 5;
  const social_label =
    product.social_proof_kind === 'views' ? 'vistas recientes' : 'ventas';
  const scaled_original_cop =
    product.original_price_cop !== null
      ? product.original_price_cop * active_tier.quantity
      : null;

  const filtered_recommendations = useMemo(
    () =>
      recommendations
        .filter((item) => item.slug !== product.slug)
        .slice(0, 4),
    [product.slug, recommendations],
  );

  return (
    <div className="space-y-6 sm:space-y-8 pb-24 lg:pb-4">
      {/* Botón ← Volver + Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={on_back}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-border-subtle bg-surface hover:bg-surface-muted text-xs sm:text-sm font-semibold text-text-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>← Volver</span>
          </button>

          <nav
            aria-label="Ruta de navegación"
            className="flex items-center gap-1.5 text-xs text-text-secondary min-w-0 overflow-hidden"
          >
            <button
              type="button"
              onClick={on_navigate_home}
              className="hover:text-text-primary hover:underline transition-colors cursor-pointer shrink-0"
            >
              Inicio
            </button>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => on_navigate_category(product.category_slug)}
              className="hover:text-text-primary hover:underline transition-colors cursor-pointer shrink-0"
            >
              {category_label}
            </button>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span
              className="font-semibold text-text-primary truncate"
              aria-current="page"
            >
              {product.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Layout 2 columnas escritorio (~52% izquierda / ~48% derecha sticky) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,52fr)_minmax(0,48fr)] gap-6 lg:gap-8 items-start">
        {/* Columna izquierda fila 1: Galería */}
        <div className="lg:col-start-1 lg:row-start-1 min-w-0">
          <ProductGallery
            title={product.title}
            gallery_svg_ids={product.gallery_svg_ids}
            shipping_origin={product.shipping_origin}
            promo_tag={product.promo_tag}
            is_ad={product.is_ad}
            pack_badge={product.pack_badge}
            active_index={active_gallery_index}
            on_select_index={set_active_gallery_index}
          />
        </div>

        {/* Columna derecha sticky: Panel de compra */}
        <aside
          aria-label="Configuración y compra del producto"
          className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 min-w-0 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6 space-y-5 shadow-xs"
        >
          {/* Meta superior: marca / vendedor / ranking */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {product.brand_name ? (
              <span className="px-2.5 py-0.5 rounded-full bg-surface-muted border border-border-subtle font-semibold text-text-primary">
                {product.brand_name}
              </span>
            ) : null}

            {product.ranking_badge ? (
              <span className="text-[11px] font-bold text-trust-green uppercase">
                {product.ranking_badge.kind === 'best_seller'
                  ? 'Más vendido'
                  : 'Mejor calificado'}{' '}
                · {product.ranking_badge.category_label}
              </span>
            ) : null}

            {product.seller_tier === 'star_seller' ? (
              <span className="inline-flex items-center gap-1 font-semibold text-seller-star">
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Vendedor estrella
              </span>
            ) : product.seller_tier === 'repeat_customers' ? (
              <span className="inline-flex items-center gap-1 font-medium text-text-secondary">
                <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Clientes frecuentes
              </span>
            ) : product.seller_tier === 'new_seller' ? (
              <span className="inline-flex items-center gap-1 font-medium text-trust-green">
                <Sprout className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Nuevo lanzamiento
              </span>
            ) : null}
          </div>

          {/* Título + rating + ventas */}
          <div className="space-y-2">
            <h1 className="font-display text-lg sm:text-2xl font-extrabold text-text-primary leading-snug">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              {product.rating_x10 !== null ? (
                <div className="inline-flex items-center gap-1.5 tabular-nums">
                  <span className="font-bold text-text-primary">
                    {(product.rating_x10 / 10).toFixed(1).replace('.', ',')}
                  </span>
                  <div
                    className="flex items-center gap-0.5 text-accent-primary"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < rounded_stars
                            ? 'fill-current'
                            : 'text-border-subtle'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-text-secondary">
                    ({format_compact_count(product.reviews_count)} reseñas)
                  </span>
                </div>
              ) : null}

              <span className="inline-flex items-center gap-1 text-text-secondary tabular-nums">
                <Flame
                  className="w-3.5 h-3.5 text-accent-primary shrink-0"
                  aria-hidden="true"
                />
                {format_compact_count(product.social_proof_count)} {social_label}
              </span>
            </div>
          </div>

          {/* Bloque de precio COP entero + precio unitario por kit */}
          <div className="rounded-xl bg-peach-banner border border-border-subtle p-3.5 space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular-nums">
              <span className="text-2xl sm:text-3xl font-extrabold text-urgency whitespace-nowrap">
                {format_cop(active_tier.total_price_cop)}
              </span>

              {scaled_original_cop !== null ? (
                <span className="text-xs sm:text-sm line-through text-price-muted whitespace-nowrap">
                  {format_cop(scaled_original_cop)}
                </span>
              ) : null}

              {product.discount_pct ? (
                <span className="px-2 py-0.5 rounded bg-flash-red text-on-dark text-[11px] font-bold leading-none whitespace-nowrap">
                  -{product.discount_pct}%
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-text-primary font-medium tabular-nums whitespace-nowrap">
                {active_tier.label} ·{' '}
                <strong className="font-bold">
                  {format_cop(active_tier.unit_price_cop)}
                </strong>{' '}
                por unidad
              </span>

              {active_tier.savings_cop > 0 ? (
                <span className="font-bold text-trust-green tabular-nums whitespace-nowrap">
                  Ahorras {format_cop(active_tier.savings_cop)} extra
                </span>
              ) : null}
            </div>

            {product.stock_urgency_label ? (
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-urgency pt-0.5">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{product.stock_urgency_label} en este lote</span>
              </p>
            ) : null}
          </div>

          {/* Selector de variantes */}
          <VariantPicker
            variants={product.variants}
            selected_by_group={selected_by_group}
            on_select_variant={handle_select_variant}
          />

          {/* Selector de kit / bundle con precio unitario */}
          <BundleTierSelector
            base_price_cop={product.price_cop}
            tiers={product.bundle_tiers}
            selected_tier_id={active_tier.id}
            on_select_tier={(tier) => set_selected_tier_id(tier.id)}
            calculate_bundle_unit_price={calculate_bundle_unit_price}
          />

          {/* Botones principales de compra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => on_add_to_cart(build_payload())}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <Plus className="w-3.5 h-3.5 -ml-1 shrink-0" aria-hidden="true" />
              <span>Agregar al carrito</span>
            </button>

            <button
              type="button"
              onClick={() => on_buy_now(build_payload())}
              className="min-h-[46px] px-5 py-2.5 rounded-full border-2 border-text-primary bg-surface hover:bg-surface-muted text-text-primary text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Comprar ahora</span>
            </button>
          </div>

          {/* Bloque compacto Escrow WECOM · Veloza */}
          <div className="rounded-xl border border-border-subtle bg-surface-page p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="w-5 h-5 text-trust-green shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold text-text-primary">
                    Compra protegida por Escrow · WECOM · Veloza
                  </h2>
                  <p className="text-[11px] text-text-secondary">
                    Liberación segura con PIN de 6 dígitos o QR al confirmar entrega
                  </p>
                </div>
              </div>

              {on_open_escrow_info ? (
                <button
                  type="button"
                  onClick={on_open_escrow_info}
                  className="text-[11px] font-bold text-trust-green hover:underline shrink-0 cursor-pointer"
                >
                  Cómo funciona
                </button>
              ) : null}
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              {product.escrow_guarantee_summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg bg-badge-local-bg text-badge-local-fg px-2.5 py-2 flex items-center gap-1.5 font-semibold">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>PIN 6 dígitos / QR</span>
              </div>
              <div className="rounded-lg bg-surface-muted text-text-primary px-2.5 py-2 flex items-center gap-1.5 font-semibold">
                <RotateCcw className="w-3.5 h-3.5 text-trust-green shrink-0" aria-hidden="true" />
                <span>Devolución 90 días</span>
              </div>
              <div className="rounded-lg bg-surface-muted text-text-primary px-2.5 py-2 flex items-center gap-1.5 font-semibold">
                <Tag className="w-3.5 h-3.5 text-accent-primary shrink-0" aria-hidden="true" />
                <span>Ajuste precio 30d</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-text-secondary">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-trust-green" aria-hidden="true" />
                {product.shipping_origin === 'local'
                  ? 'Despacho local prioritario'
                  : 'Envío verificado con rastreo'}
              </span>
              <span className="inline-flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5 text-trust-green" aria-hidden="true" />
                Verificación oficial sin enlaces externos
              </span>
            </div>
          </div>
        </aside>

        {/* Columna izquierda fila 2: Características + Reseñas */}
        <div className="lg:col-start-1 lg:row-start-2 space-y-6 min-w-0">
          <section
            aria-label="Detalles y especificaciones del producto"
            className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6 space-y-3"
          >
            <h2 className="font-display text-base sm:text-lg font-extrabold text-text-primary">
              Descripción y detalles clave
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {product.short_description}
            </p>
            <ul className="space-y-2 pt-1">
              {product.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs sm:text-sm text-text-primary leading-relaxed"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-trust-green shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <ReviewsSection
            rating_x10={product.rating_x10}
            reviews_count={product.reviews_count}
            rating_breakdown={product.rating_breakdown}
            reviews={product.reviews}
            on_toggle_helpful={on_toggle_review_helpful}
          />
        </div>
      </div>

      {/* Slot inferior de recomendaciones: Completa tu pedido */}
      {filtered_recommendations.length > 0 ? (
        <section aria-label="Completa tu pedido" className="space-y-3.5 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-xl font-extrabold text-text-primary">
              Completa tu pedido
            </h2>
            <span className="text-xs text-text-secondary">
              Combina para envío gratis desde {format_cop(89000)}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered_recommendations.map((rec, idx) => (
              <ProductCard
                key={rec.id}
                product={rec}
                show_description_popover={false}
                is_last_column={(idx + 1) % 4 === 0}
                on_open_product={on_open_product}
                on_add_to_cart={on_add_recommendation_to_cart}
                on_quick_view={on_quick_view_recommendation}
                on_prefetch_product={on_prefetch_product}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Barra fija inferior en móvil: precio COP + Agregar al carrito */}
      <div
        aria-label="Barra rápida de compra móvil"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border-subtle bg-surface/95 backdrop-blur-xs px-3 py-2.5 shadow-2xl flex items-center justify-between gap-3"
      >
        <div className="min-w-0 tabular-nums">
          <p className="text-base font-extrabold text-urgency whitespace-nowrap leading-tight">
            {format_cop(active_tier.total_price_cop)}
          </p>
          <p className="text-[11px] text-text-secondary truncate">
            {active_tier.label} · {format_cop(active_tier.unit_price_cop)}/u
          </p>
        </div>

        <button
          type="button"
          onClick={() => on_add_to_cart(build_payload())}
          className="min-h-[44px] px-5 py-2 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Agregar al carrito</span>
        </button>
      </div>
    </div>
  );
}
