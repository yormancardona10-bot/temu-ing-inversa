import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Landmark,
  Lock,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
} from 'lucide-react';
import type {
  AuthSession,
  CartLineItem,
  CartQuoteView,
  ProductSummary,
} from '../../contracts/types';
import { ProductIllustrationSvg } from '../../mocks/product_svgs';
import { format_cop } from '../../utils/format';
import { ProductCard } from '../catalog';

export interface CartPageViewProps {
  items: CartLineItem[];
  quote: CartQuoteView;
  session: AuthSession | null;
  recommendations: ProductSummary[];
  recommendations_state: 'loading' | 'ready';
  on_continue_shopping: () => void;
  on_auth_click: () => void;
  on_toggle_item_selected: (line_id: string) => void;
  on_toggle_all_selected: (selected: boolean) => void;
  on_update_quantity: (line_id: string, next_quantity: number) => void;
  on_remove_item: (line_id: string) => void;
  on_checkout: () => void;
  on_open_product?: (product: ProductSummary) => void;
  on_add_to_cart: (product: ProductSummary) => void;
  on_quick_view: (product: ProductSummary) => void;
  on_prefetch_product?: (slug: string) => void;
}

function get_shipping_progress_class(
  subtotal: number,
  threshold: number,
): string {
  if (threshold <= 0) return 'w-full';
  const ratio = Math.min(1, Math.max(0, subtotal / threshold));
  if (ratio >= 1) return 'w-full';
  if (ratio >= 0.85) return 'w-11/12';
  if (ratio >= 0.75) return 'w-3/4';
  if (ratio >= 0.6) return 'w-2/3';
  if (ratio >= 0.45) return 'w-1/2';
  if (ratio >= 0.25) return 'w-1/3';
  if (ratio > 0) return 'w-1/5';
  return 'w-0';
}

function EmptyCartDashedSvg() {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      aria-hidden="true"
      className="mx-auto text-text-secondary"
    >
      <circle
        cx="56"
        cy="56"
        r="50"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <path
        d="M28 34H37L44 70H79L85 44H40"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="4 3"
      />
      <circle cx="48" cy="80" r="4.5" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="75" cy="80" r="4.5" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M54 53H68M61 46V60"
        stroke="var(--color-accent-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RecommendationSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-border-subtle bg-surface p-2 flex flex-col gap-2.5 animate-pulse"
    >
      <div className="aspect-square w-full rounded-lg bg-skeleton" />
      <div className="space-y-2 px-0.5 pb-0.5">
        <div className="h-3.5 w-11/12 rounded bg-skeleton" />
        <div className="flex items-center justify-between gap-2">
          <div className="h-3.5 w-1/2 rounded bg-skeleton" />
          <div className="h-8 w-9 rounded-full bg-skeleton" />
        </div>
      </div>
    </div>
  );
}

export function CartPageView({
  items,
  quote,
  session,
  recommendations,
  recommendations_state,
  on_continue_shopping,
  on_auth_click,
  on_toggle_item_selected,
  on_toggle_all_selected,
  on_update_quantity,
  on_remove_item,
  on_checkout,
  on_open_product,
  on_add_to_cart,
  on_quick_view,
  on_prefetch_product,
}: CartPageViewProps) {
  const all_selected = items.length > 0 && items.every((item) => item.selected);
  const missing_for_free_shipping = Math.max(
    0,
    quote.free_shipping_threshold_cop - quote.subtotal_cop,
  );
  const unlocked_free_shipping =
    quote.selected_count > 0 && missing_for_free_shipping === 0;

  return (
    <div className="space-y-5">
      {/* Breadcrumb Inicio > Carrito */}
      <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs text-text-secondary">
        <button
          type="button"
          onClick={on_continue_shopping}
          className="hover:text-text-primary hover:underline transition-colors cursor-pointer"
        >
          Inicio
        </button>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-text-primary" aria-current="page">
          Carrito
        </span>
      </nav>

      {/* Layout de 2 columnas escritorio (~68% / ~32% sticky) y 1 col móvil */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna principal (~68%) */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Banner suave peach-banner */}
          <div className="rounded-xl bg-peach-banner border border-border-subtle px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-text-primary">
            <Truck
              className="w-5 h-5 text-trust-green shrink-0"
              aria-hidden="true"
            />
            <p className="font-medium leading-snug">
              Envío gratis{' '}
              <span className="text-text-secondary font-normal">
                (Excepto artículos con envío gestionado por vendedores)
              </span>
            </p>
          </div>

          {items.length === 0 ? (
            /* Estado vacío fiel a 14-03-37 */
            <section
              aria-label="Carrito vacío"
              className="rounded-2xl border border-border-subtle bg-surface px-5 py-10 text-center space-y-4"
            >
              <EmptyCartDashedSvg />

              <div className="space-y-1">
                <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary">
                  El carrito de compras está vacío
                </h1>
                <p className="text-xs sm:text-sm text-text-secondary">
                  Agrega tus artículos favoritos.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                {!session ? (
                  <button
                    type="button"
                    onClick={on_auth_click}
                    className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Iniciar sesión/Registrarse
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={on_continue_shopping}
                  className={`w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    session
                      ? 'bg-accent-primary hover:bg-accent-primary-hover text-on-accent'
                      : 'border border-border-subtle bg-surface hover:bg-surface-muted text-text-primary'
                  }`}
                >
                  Comienza a comprar
                </button>
              </div>
            </section>
          ) : (
            /* Estado con ítems */
            <section
              aria-label="Artículos en tu carrito"
              className="rounded-2xl border border-border-subtle bg-surface overflow-hidden"
            >
              {/* Barra dinámica de envío gratis */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-border-subtle bg-surface-muted/40 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 font-semibold text-text-primary">
                    {unlocked_free_shipping ? (
                      <>
                        <CheckCircle2
                          className="w-4 h-4 text-trust-green shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-trust-green">
                          ¡Envío gratis desbloqueado!
                        </span>
                      </>
                    ) : (
                      <span>
                        Te faltan{' '}
                        <strong className="text-accent-primary tabular-nums whitespace-nowrap">
                          {format_cop(missing_for_free_shipping)}
                        </strong>{' '}
                        para envío gratis
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-text-secondary tabular-nums whitespace-nowrap">
                    Meta: {format_cop(quote.free_shipping_threshold_cop)}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      unlocked_free_shipping ? 'bg-trust-green' : 'bg-accent-primary'
                    } ${get_shipping_progress_class(
                      quote.subtotal_cop,
                      quote.free_shipping_threshold_cop,
                    )}`}
                  />
                </div>
              </div>

              {/* Seleccionar todo */}
              <div className="px-4 sm:px-5 py-3 border-b border-border-subtle flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-text-primary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={all_selected}
                    onChange={(event) =>
                      on_toggle_all_selected(event.target.checked)
                    }
                    className="w-4 h-4 accent-accent-primary rounded cursor-pointer"
                  />
                  <span>Seleccionar todo ({items.length})</span>
                </label>

                <span className="text-xs text-text-secondary tabular-nums">
                  {quote.selected_count} seleccionados
                </span>
              </div>

              {/* Lista de líneas */}
              <ul className="divide-y divide-border-subtle">
                {items.map((line) => {
                  const line_id = line.line_key ?? line.product.id;
                  const effective_unit_cop =
                    line.unit_price_cop ?? line.product.price_cop;

                  return (
                    <li
                      key={line_id}
                      className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
                    >
                      <input
                        type="checkbox"
                        checked={line.selected}
                        onChange={() => on_toggle_item_selected(line_id)}
                        aria-label={`Seleccionar ${line.product.title}`}
                        className="mt-8 w-4 h-4 accent-accent-primary rounded shrink-0 cursor-pointer"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          (on_open_product ?? on_quick_view)(line.product)
                        }
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-surface-muted/70 border border-border-subtle flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ProductIllustrationSvg
                          svg_id={line.product.image_svg_id}
                          class_name="w-16 h-16 sm:w-20 sm:h-20"
                        />
                      </button>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <button
                              type="button"
                              onClick={() =>
                                (on_open_product ?? on_quick_view)(line.product)
                              }
                              className="text-left text-xs sm:text-sm font-semibold text-text-primary hover:underline line-clamp-2 cursor-pointer"
                            >
                              {line.product.title}
                            </button>
                            {line.variant_label || line.bundle_label ? (
                              <p className="text-[11px] text-text-secondary">
                                {[line.variant_label, line.bundle_label]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() => on_remove_item(line_id)}
                            aria-label={`Eliminar ${line.product.title}`}
                            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-text-secondary hover:text-flash-red hover:bg-surface-muted transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span className="text-sm sm:text-base font-extrabold text-urgency whitespace-nowrap">
                              {format_cop(effective_unit_cop)}
                            </span>
                            {line.product.original_price_cop !== null ? (
                              <span className="text-xs line-through text-price-muted whitespace-nowrap">
                                {format_cop(line.product.original_price_cop)}
                              </span>
                            ) : null}
                            {line.quantity > 1 ? (
                              <span className="text-[11px] text-text-secondary whitespace-nowrap">
                                × {line.quantity} ={' '}
                                <strong className="text-text-primary">
                                  {format_cop(effective_unit_cop * line.quantity)}
                                </strong>
                              </span>
                            ) : null}
                          </div>

                          {/* Selector - / cantidad / + */}
                          <div className="inline-flex items-center rounded-full border border-border-subtle bg-surface">
                            <button
                              type="button"
                              onClick={() =>
                                on_update_quantity(line_id, line.quantity - 1)
                              }
                              aria-label={`Disminuir cantidad de ${line.product.title}`}
                              className="w-9 h-9 inline-flex items-center justify-center text-text-primary hover:bg-surface-muted rounded-l-full cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span
                              aria-label="Cantidad"
                              className="min-w-[28px] text-center text-xs sm:text-sm font-bold text-text-primary tabular-nums"
                            >
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                on_update_quantity(line_id, line.quantity + 1)
                              }
                              aria-label={`Aumentar cantidad de ${line.product.title}`}
                              className="w-9 h-9 inline-flex items-center justify-center text-text-primary hover:bg-surface-muted rounded-r-full cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Sección inferior: Artículos que tal vez quieras agregar */}
          <section
            aria-label="Artículos que tal vez quieras agregar"
            className="space-y-3.5 pt-2"
          >
            <h2 className="font-display text-base sm:text-lg font-bold text-text-primary">
              Artículos que tal vez quieras agregar
            </h2>

            {recommendations_state === 'loading' ? (
              <div
                aria-label="Cargando recomendaciones para el carrito"
                className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
              >
                {Array.from({ length: 8 }).map((_, idx) => (
                  <RecommendationSkeletonCard key={idx} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {recommendations.slice(0, 8).map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    show_description_popover={false}
                    is_last_column={(idx + 1) % 4 === 0}
                    on_open_product={on_open_product}
                    on_add_to_cart={on_add_to_cart}
                    on_quick_view={on_quick_view}
                    on_prefetch_product={on_prefetch_product}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar derecha sticky (~32%): Resumen del pedido */}
        <aside
          aria-label="Resumen del pedido"
          className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-border-subtle bg-surface p-5 space-y-4 shadow-xs"
        >
          <h2 className="font-display text-base sm:text-lg font-bold text-text-primary">
            Resumen del pedido
          </h2>

          <div className="space-y-2 text-xs sm:text-sm border-b border-border-subtle pb-3.5">
            <div className="flex items-center justify-between gap-2 text-text-secondary">
              <span>Subtotal</span>
              <span className="font-medium text-text-primary tabular-nums whitespace-nowrap">
                {format_cop(quote.subtotal_cop)}
              </span>
            </div>

            {quote.discount_cop > 0 ? (
              <div className="flex items-center justify-between gap-2 text-text-secondary">
                <span>Descuento promocional</span>
                <span className="font-semibold text-trust-green tabular-nums whitespace-nowrap">
                  -{format_cop(quote.discount_cop)}
                </span>
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-2 text-text-secondary">
              <span>Envío estimado</span>
              <span className="font-medium text-text-primary tabular-nums whitespace-nowrap">
                {quote.selected_count === 0
                  ? format_cop(0)
                  : quote.shipping_cop === 0
                    ? 'Gratis'
                    : format_cop(quote.shipping_cop)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-border-subtle">
              <span className="text-sm sm:text-base font-bold text-text-primary">
                Total
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-text-primary tabular-nums whitespace-nowrap">
                {format_cop(quote.total_cop)}
              </span>
            </div>

            <p className="text-[11px] text-text-secondary">
              Consulta el monto final de tu pago real.
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={quote.selected_count === 0}
              onClick={on_checkout}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-45 disabled:cursor-not-allowed text-on-accent text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">Pagar ({quote.selected_count})</span>
            </button>

            <p className="text-[11px] text-text-secondary leading-snug text-center">
              No se te cobrará hasta que revises este pedido en la página siguiente.
            </p>
          </div>

          {/* Banner verde igualación de precios */}
          <div className="rounded-xl bg-badge-local-bg text-badge-local-fg px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Si ves un precio más barato, ¡te lo igualamos!</span>
          </div>

          {/* Bloque Opciones de pago seguro + Escrow */}
          <div className="space-y-2.5 pt-1 text-xs">
            <div className="flex items-center gap-2 font-bold text-text-primary">
              <Lock className="w-4 h-4 text-trust-green shrink-0" aria-hidden="true" />
              <span>Opciones de pago seguro</span>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Tus pagos viajan cifrados bajo custodia <strong className="text-text-primary">Escrow</strong> y solo se liberan al confirmar tu entrega con PIN de 6 dígitos.
            </p>
            <div className="flex items-center gap-2 text-text-secondary">
              <span className="px-2 py-1 rounded border border-border-subtle bg-surface-muted/50 inline-flex items-center gap-1 text-[10px] font-semibold text-text-primary">
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                Tarjetas
              </span>
              <span className="px-2 py-1 rounded border border-border-subtle bg-surface-muted/50 inline-flex items-center gap-1 text-[10px] font-semibold text-text-primary">
                <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
                PSE
              </span>
              <span className="px-2 py-1 rounded border border-border-subtle bg-surface-muted/50 inline-flex items-center gap-1 text-[10px] font-semibold text-text-primary">
                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                QR Escrow
              </span>
            </div>
          </div>

          {/* Ítems numerados */}
          <ol className="space-y-1.5 pt-2 border-t border-border-subtle text-xs text-text-secondary">
            <li className="font-medium text-text-primary">
              1. Métodos de pago verificados en Colombia
            </li>
            <li className="font-medium text-text-primary">
              2. Certificación de seguridad y custodia Escrow
            </li>
          </ol>

          {/* Privacidad segura */}
          <div className="pt-2 border-t border-border-subtle space-y-1 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-text-primary">
              <ShieldCheck className="w-4 h-4 text-trust-green shrink-0" aria-hidden="true" />
              <span>Privacidad segura</span>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Veloza Lab protege tus datos personales y nunca expone tu dirección ni teléfono en chats externos.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
