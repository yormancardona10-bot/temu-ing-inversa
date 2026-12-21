import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import {
  calculate_bundle_unit_price_fallback,
  compute_cart_quote,
  prefetch_product_in_bridge,
  resolve_bridge_mode,
} from './adapters/bridge';
import type {
  AuthProviderKey,
  AuthSession,
  BridgeMode,
  CartLineItem,
  CartQuoteView,
  CatalogViewState,
  CategoryNode,
  CategorySubItem,
  ChannelKey,
  FeedSortKey,
  HelpMenuItem,
  InterestChip,
  LayoutVariant,
  ProductSummary,
  ThemeMode,
  TopPromoSlot,
} from './contracts/types';
import { AuthModal, StepUpVerifyModal } from './features/auth';
import { CartPageView } from './features/cart';
import { ChannelGridPage, HomeDiscoveryView } from './features/catalog';
import { ProductDetailView } from './features/pdp';
import type { PdpAddToCartPayload } from './features/pdp';
import {
  AppHeader,
  StickyUtilityRail,
  TrustAlertStrip,
} from './features/shell';
import {
  BEST_SELLERS_CHIPS,
  BOOTSTRAP_MOCK,
  CATALOG_SORT_OPTIONS,
  FLASH_DEALS_MOCK,
  get_product_detail_mock,
  HOME_INTEREST_CHIPS,
  NEW_IN_CHIPS,
  PRODUCTS_MOCK,
  STEP_UP_CHALLENGE_MOCK,
  TOP_RATED_CHIPS,
} from './mocks/catalog.mock';
import { ProductIllustrationSvg } from './mocks/product_svgs';
import { format_cop } from './utils/format';

const BRIDGE_MODE: BridgeMode = resolve_bridge_mode();

type InfoModalKind = 'none' | 'escrow_alert' | 'session';

function resolve_variant(
  channel: ChannelKey,
  has_active_pdp: boolean,
): LayoutVariant {
  if (has_active_pdp) return 'channel-light';
  if (channel === 'home') return 'hero-green';
  if (channel === 'cart') return 'checkout-minimal';
  return 'channel-light';
}

function get_channel_meta(
  channel: Extract<ChannelKey, 'best_sellers' | 'top_rated' | 'new_in'>,
): {
  title: string;
  subtitle: string;
  chips: InterestChip[];
} {
  switch (channel) {
    case 'best_sellers':
      return {
        title: 'Artículos más vendidos',
        subtitle:
          'Ranking por volumen real de ventas y vendedores con mayor respaldo.',
        chips: BEST_SELLERS_CHIPS,
      };
    case 'top_rated':
      return {
        title: '5 estrellas',
        subtitle:
          'Productos mejor calificados (4.5 a 5.0) con despacho local verificado.',
        chips: TOP_RATED_CHIPS,
      };
    case 'new_in':
      return {
        title: 'Lo nuevo',
        subtitle:
          'Lanzamientos recientes; pasa el cursor en escritorio para leer la ficha extendida.',
        chips: NEW_IN_CHIPS,
      };
  }
}

export default function App() {
  const [theme_mode, set_theme_mode] = useState<ThemeMode>('temu-lab');
  const [active_channel, set_active_channel] = useState<ChannelKey>('home');
  const [search_query, set_search_query] = useState('');
  const [active_chip_slug, set_active_chip_slug] = useState<string>('all');
  const [sort_key, set_sort_key] = useState<FeedSortKey>('recommended');
  const [view_state, set_view_state] = useState<CatalogViewState>('ready');
  const [visible_limit, set_visible_limit] = useState<number>(10);

  const [cart_items, set_cart_items] = useState<CartLineItem[]>([]);
  const [recommendations_state, set_recommendations_state] = useState<
    'loading' | 'ready'
  >('ready');

  const [session, set_session] = useState<AuthSession | null>(null);
  const [is_auth_modal_open, set_is_auth_modal_open] = useState(false);
  const [is_step_up_open, set_is_step_up_open] = useState(false);
  const [pending_auth_label, set_pending_auth_label] = useState<string>('');

  const [info_modal, set_info_modal] = useState<InfoModalKind>('none');
  const [quick_view_product, set_quick_view_product] =
    useState<ProductSummary | null>(null);
  const [active_pdp_slug, set_active_pdp_slug] = useState<string | null>(null);
  const [toast_message, set_toast_message] = useState<string | null>(null);
  const [prefetch_count, set_prefetch_count] = useState<number>(0);

  const active_pdp_product = useMemo(
    () =>
      active_pdp_slug
        ? get_product_detail_mock(
            active_pdp_slug,
            calculate_bundle_unit_price_fallback,
          )
        : null,
    [active_pdp_slug],
  );

  const layout_variant = resolve_variant(
    active_channel,
    Boolean(active_pdp_product),
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme_mode);
  }, [theme_mode]);

  useEffect(() => {
    if (!toast_message) return;
    const timer = window.setTimeout(() => set_toast_message(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast_message]);

  useEffect(() => {
    if (info_modal === 'none' && !quick_view_product) return;
    const on_key_down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        set_info_modal('none');
        set_quick_view_product(null);
      }
    };
    window.addEventListener('keydown', on_key_down);
    return () => window.removeEventListener('keydown', on_key_down);
  }, [info_modal, quick_view_product]);

  const show_toast = useCallback((message: string) => {
    set_toast_message(message);
  }, []);

  const handle_prefetch_product = useCallback((slug: string) => {
    void prefetch_product_in_bridge(slug, BRIDGE_MODE).then((res) => {
      if (res !== undefined) {
        console.debug('[prefetch]', slug, BRIDGE_MODE);
        set_prefetch_count((prev) => prev + 1);
      }
    });
  }, []);

  const handle_toggle_theme = () => {
    set_theme_mode((prev) =>
      prev === 'temu-lab' ? 'veloza-arena' : 'temu-lab',
    );
  };

  const handle_change_channel = (channel: ChannelKey) => {
    set_active_pdp_slug(null);
    set_active_channel(channel);
    set_active_chip_slug('all');
    set_sort_key('recommended');
    set_visible_limit(10);
  };

  const handle_open_product = useCallback((product: ProductSummary) => {
    set_quick_view_product(null);
    set_active_pdp_slug(product.slug);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handle_add_to_cart = (product: ProductSummary) => {
    set_cart_items((prev) => {
      const target_key = `${product.id}::default::tier-1`;
      const existing = prev.find(
        (line) => (line.line_key ?? line.product.id) === target_key || line.line_key === undefined && line.product.id === product.id,
      );
      if (existing) {
        const match_id = existing.line_key ?? existing.product.id;
        return prev.map((line) =>
          (line.line_key ?? line.product.id) === match_id
            ? { ...line, quantity: line.quantity + 1, selected: true }
            : line,
        );
      }
      return [
        ...prev,
        {
          line_key: target_key,
          product,
          quantity: 1,
          selected: true,
          bundle_tier_id: 'tier-1',
          bundle_label: '1 unidad',
          unit_price_cop: product.price_cop,
        },
      ];
    });
    show_toast(
      `Agregado al carrito: ${product.title} (${format_cop(product.price_cop)})`,
    );
  };

  const handle_pdp_add_to_cart = (
    payload: PdpAddToCartPayload,
    navigate_to_cart = false,
  ) => {
    const variant_id =
      payload.selected_variants.map((v) => v.id).join('+') || 'default';
    const variant_label = payload.selected_variants
      .map((v) => v.value_label)
      .join(' · ');
    const line_key = `${payload.product.id}::${variant_id}::${payload.selected_bundle_tier.id}`;

    set_cart_items((prev) => {
      const existing = prev.find(
        (line) => (line.line_key ?? line.product.id) === line_key,
      );
      if (existing) {
        return prev.map((line) =>
          (line.line_key ?? line.product.id) === line_key
            ? {
                ...line,
                quantity: line.quantity + payload.selected_bundle_tier.quantity,
                unit_price_cop: payload.selected_bundle_tier.unit_price_cop,
                selected: true,
              }
            : line,
        );
      }
      return [
        ...prev,
        {
          line_key,
          product: payload.product,
          quantity: payload.selected_bundle_tier.quantity,
          selected: true,
          variant_id,
          variant_label: variant_label || undefined,
          bundle_tier_id: payload.selected_bundle_tier.id,
          bundle_label: payload.selected_bundle_tier.label,
          unit_price_cop: payload.selected_bundle_tier.unit_price_cop,
        },
      ];
    });

    if (navigate_to_cart) {
      set_active_pdp_slug(null);
      set_active_channel('cart');
      show_toast(
        `Listo en tu carrito (${payload.selected_bundle_tier.label} · ${format_cop(payload.selected_bundle_tier.total_price_cop)})`,
      );
    } else {
      show_toast(
        `Agregado: ${payload.selected_bundle_tier.label} · ${format_cop(payload.selected_bundle_tier.total_price_cop)}`,
      );
    }
  };

  const handle_toggle_item_selected = (line_id: string) => {
    set_cart_items((prev) =>
      prev.map((line) =>
        (line.line_key ?? line.product.id) === line_id
          ? { ...line, selected: !line.selected }
          : line,
      ),
    );
  };

  const handle_toggle_all_selected = (selected: boolean) => {
    set_cart_items((prev) => prev.map((line) => ({ ...line, selected })));
  };

  const handle_update_quantity = (line_id: string, next_quantity: number) => {
    if (next_quantity <= 0) {
      set_cart_items((prev) =>
        prev.filter((line) => (line.line_key ?? line.product.id) !== line_id),
      );
      return;
    }
    set_cart_items((prev) =>
      prev.map((line) =>
        (line.line_key ?? line.product.id) === line_id
          ? { ...line, quantity: next_quantity }
          : line,
      ),
    );
  };

  const handle_remove_item = (line_id: string) => {
    set_cart_items((prev) =>
      prev.filter((line) => (line.line_key ?? line.product.id) !== line_id),
    );
    show_toast('Artículo eliminado del carrito.');
  };

  const handle_select_category = (category: CategoryNode) => {
    set_active_pdp_slug(null);
    set_active_channel('best_sellers');
    set_active_chip_slug(category.slug === 'destacado' ? 'all' : category.slug);
    set_visible_limit(15);
    show_toast(`Categoría aplicada: ${category.label}`);
  };

  const handle_select_subcategory = (
    category: CategoryNode,
    sub_item: CategorySubItem,
  ) => {
    set_active_pdp_slug(null);
    set_active_channel('best_sellers');
    set_active_chip_slug(category.slug === 'destacado' ? 'all' : category.slug);
    set_search_query('');
    show_toast(`${category.label} → ${sub_item.label}`);
  };

  const handle_search_submit = (query: string) => {
    set_active_pdp_slug(null);
    set_search_query(query);
    if (active_channel === 'cart') {
      set_active_channel('best_sellers');
    }
    set_visible_limit(15);
    show_toast(`Mostrando resultados para "${query}"`);
  };

  const handle_clear_filters = () => {
    set_active_chip_slug('all');
    set_search_query('');
    set_sort_key('recommended');
    set_view_state('ready');
    set_visible_limit(10);
  };

  const handle_select_help = (item: HelpMenuItem) => {
    if (
      item.action_key === 'escrow_security' ||
      item.action_key === 'buyer_protection'
    ) {
      set_info_modal('escrow_alert');
    }
    show_toast(`Ayuda: ${item.label}`);
  };

  const handle_promo_click = (slot: TopPromoSlot) => {
    show_toast(`${slot.title}${slot.subtitle ? ` · ${slot.subtitle}` : ''}`);
  };

  const handle_open_auth = () => {
    if (session) {
      set_info_modal('session');
    } else {
      set_is_auth_modal_open(true);
    }
  };

  const handle_auth_identifier = (identifier: string) => {
    set_pending_auth_label(identifier);
    set_is_step_up_open(true);
  };

  const handle_oauth_click = (provider: AuthProviderKey) => {
    const label_map: Record<AuthProviderKey, string> = {
      google: 'Google',
      facebook: 'Facebook',
      apple: 'Apple',
    };
    set_pending_auth_label(`Cuenta ${label_map[provider]}`);
    set_is_step_up_open(true);
  };

  const handle_step_up_verify = (
    _challenge_id: string,
    _selected_option_id: string,
  ) => {
    const is_email = pending_auth_label.includes('@');
    const display = is_email
      ? pending_auth_label.split('@')[0] || 'Camila R.'
      : pending_auth_label || 'Camila R.';
    set_session({
      user_id: 'usr-demo-01',
      display_name: display,
      email: is_email ? pending_auth_label : 'camila@veloza.example',
    });
    set_is_step_up_open(false);
    set_is_auth_modal_open(false);
    show_toast(`Verificación completada · Sesión activa: ${display}`);
  };

  const cart_count = useMemo(
    () => cart_items.reduce((sum, line) => sum + line.quantity, 0),
    [cart_items],
  );

  const cart_quote: CartQuoteView = useMemo(
    () => compute_cart_quote(cart_items),
    [cart_items],
  );

  const filtered_products = useMemo(() => {
    const normalized_query = search_query.trim().toLowerCase();

    const base = PRODUCTS_MOCK.filter((product) => {
      const matches_chip =
        active_chip_slug === 'all' ||
        product.category_slug === active_chip_slug;

      const matches_query =
        !normalized_query ||
        product.title.toLowerCase().includes(normalized_query) ||
        product.short_description.toLowerCase().includes(normalized_query) ||
        product.category_slug.toLowerCase().includes(normalized_query) ||
        (product.brand_name?.toLowerCase().includes(normalized_query) ?? false);

      return matches_chip && matches_query;
    });

    const channel_ordered = [...base];

    if (sort_key === 'sales_desc') {
      channel_ordered.sort((a, b) => {
        const a_sales =
          a.social_proof_kind === 'sales' ? a.social_proof_count : 0;
        const b_sales =
          b.social_proof_kind === 'sales' ? b.social_proof_count : 0;
        return b_sales - a_sales;
      });
    } else if (sort_key === 'price_asc') {
      channel_ordered.sort((a, b) => a.price_cop - b.price_cop);
    } else if (sort_key === 'rating_desc') {
      channel_ordered.sort(
        (a, b) => (b.rating_x10 ?? 0) - (a.rating_x10 ?? 0),
      );
    } else if (active_channel === 'best_sellers') {
      channel_ordered.sort((a, b) => {
        const a_score =
          (a.ranking_badge?.kind === 'best_seller' ? 100000 : 0) +
          (a.social_proof_kind === 'sales' ? a.social_proof_count : 0);
        const b_score =
          (b.ranking_badge?.kind === 'best_seller' ? 100000 : 0) +
          (b.social_proof_kind === 'sales' ? b.social_proof_count : 0);
        return b_score - a_score;
      });
    } else if (active_channel === 'top_rated') {
      channel_ordered.sort((a, b) => {
        const a_score =
          (a.shipping_origin === 'local' ? 100 : 0) + (a.rating_x10 ?? 0);
        const b_score =
          (b.shipping_origin === 'local' ? 100 : 0) + (b.rating_x10 ?? 0);
        return b_score - a_score;
      });
    } else if (active_channel === 'new_in') {
      channel_ordered.sort((a, b) => {
        const a_score =
          (a.seller_tier === 'new_seller' ? 100 : 0) +
          (a.social_proof_kind === 'views' ? 50 : 0);
        const b_score =
          (b.seller_tier === 'new_seller' ? 100 : 0) +
          (b.social_proof_kind === 'views' ? 50 : 0);
        return b_score - a_score;
      });
    }

    return channel_ordered;
  }, [active_channel, active_chip_slug, search_query, sort_key]);

  const visible_products = filtered_products.slice(0, visible_limit);
  const has_more = visible_products.length < filtered_products.length;

  const channel_meta =
    active_channel === 'best_sellers' ||
    active_channel === 'top_rated' ||
    active_channel === 'new_in'
      ? get_channel_meta(active_channel)
      : null;

  return (
    <div className="min-h-screen bg-surface-page text-text-primary flex flex-col">
      <AppHeader
        layout_variant={layout_variant}
        theme_mode={theme_mode}
        active_channel={active_channel}
        bootstrap={BOOTSTRAP_MOCK}
        cart_count={cart_count}
        session={session}
        search_query={search_query}
        active_category_slug={
          active_chip_slug === 'all' ? 'destacado' : active_chip_slug
        }
        on_change_channel={handle_change_channel}
        on_toggle_theme={handle_toggle_theme}
        on_search_change={set_search_query}
        on_search_submit={handle_search_submit}
        on_select_category={handle_select_category}
        on_select_subcategory={handle_select_subcategory}
        on_select_help_item={handle_select_help}
        on_promo_click={handle_promo_click}
        on_auth_click={handle_open_auth}
        on_cart_click={() => handle_change_channel('cart')}
        on_language_click={() =>
          show_toast('Idioma activo: Español · Moneda: COP enteros')
        }
        on_logo_click={() => handle_change_channel('home')}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28">
        {active_pdp_product ? (
          <ProductDetailView
            product={active_pdp_product}
            category_label={
              BOOTSTRAP_MOCK.categories.find(
                (cat) => cat.slug === active_pdp_product.category_slug,
              )?.label ?? 'Catálogo Veloza'
            }
            recommendations={PRODUCTS_MOCK}
            calculate_bundle_unit_price={calculate_bundle_unit_price_fallback}
            on_back={() => set_active_pdp_slug(null)}
            on_navigate_home={() => handle_change_channel('home')}
            on_navigate_category={(category_slug) => {
              set_active_pdp_slug(null);
              set_active_channel('best_sellers');
              set_active_chip_slug(
                category_slug === 'destacado' ? 'all' : category_slug,
              );
            }}
            on_add_to_cart={(payload) => handle_pdp_add_to_cart(payload, false)}
            on_buy_now={(payload) => handle_pdp_add_to_cart(payload, true)}
            on_open_product={handle_open_product}
            on_quick_view_recommendation={(product) =>
              set_quick_view_product(product)
            }
            on_add_recommendation_to_cart={handle_add_to_cart}
            on_prefetch_product={handle_prefetch_product}
            on_open_escrow_info={() => set_info_modal('escrow_alert')}
          />
        ) : (
          <>
            {active_channel === 'home' ? (
              <HomeDiscoveryView
                trust_strip_slot={
                  <TrustAlertStrip
                    trust_alert={BOOTSTRAP_MOCK.trust_alert}
                    on_open_pillars={() => set_info_modal('escrow_alert')}
                    on_open_alert_details={() => set_info_modal('escrow_alert')}
                  />
                }
                flash_deals={FLASH_DEALS_MOCK}
                interest_chips={HOME_INTEREST_CHIPS}
                active_chip_slug={active_chip_slug}
                products={visible_products}
                view_state={view_state}
                has_more={has_more}
                on_select_chip={(slug) => {
                  set_active_chip_slug(slug);
                  set_visible_limit(10);
                }}
                on_load_more={() => set_visible_limit((prev) => prev + 10)}
                on_clear_filters={handle_clear_filters}
                on_retry={() => set_view_state('ready')}
                on_open_product={handle_open_product}
                on_add_to_cart={handle_add_to_cart}
                on_quick_view={(product) => set_quick_view_product(product)}
                on_prefetch_product={handle_prefetch_product}
                on_view_all_deals={() => handle_change_channel('best_sellers')}
              />
            ) : null}

            {channel_meta ? (
              <ChannelGridPage
                channel={
                  active_channel as Extract<
                    ChannelKey,
                    'best_sellers' | 'top_rated' | 'new_in'
                  >
                }
                title={channel_meta.title}
                subtitle={channel_meta.subtitle}
                products={visible_products}
                view_state={view_state}
                chips={channel_meta.chips}
                active_chip_slug={active_chip_slug}
                sort_key={sort_key}
                sort_options={CATALOG_SORT_OPTIONS}
                has_more={has_more}
                on_select_chip={(slug) => {
                  set_active_chip_slug(slug);
                  set_visible_limit(10);
                }}
                on_change_sort={set_sort_key}
                on_load_more={() => set_visible_limit((prev) => prev + 10)}
                on_clear_filters={handle_clear_filters}
                on_retry={() => set_view_state('ready')}
                on_open_product={handle_open_product}
                on_add_to_cart={handle_add_to_cart}
                on_quick_view={(product) => set_quick_view_product(product)}
                on_prefetch_product={handle_prefetch_product}
              />
            ) : null}

            {active_channel === 'cart' ? (
              <CartPageView
                items={cart_items}
                quote={cart_quote}
                session={session}
                recommendations={PRODUCTS_MOCK.slice(0, 8)}
                recommendations_state={recommendations_state}
                on_continue_shopping={() => handle_change_channel('home')}
                on_auth_click={handle_open_auth}
                on_toggle_item_selected={handle_toggle_item_selected}
                on_toggle_all_selected={handle_toggle_all_selected}
                on_update_quantity={handle_update_quantity}
                on_remove_item={handle_remove_item}
                on_checkout={() =>
                  show_toast(
                    `Checkout Escrow listo (${cart_quote.selected_count} ítems · ${format_cop(cart_quote.total_cop)})`,
                  )
                }
                on_open_product={handle_open_product}
                on_add_to_cart={handle_add_to_cart}
                on_quick_view={(product) => set_quick_view_product(product)}
                on_prefetch_product={handle_prefetch_product}
              />
            ) : null}
          </>
        )}
      </main>

      {/* Toast temporal */}
      {toast_message ? (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md px-4 py-2.5 rounded-full bg-text-primary text-surface shadow-xl flex items-center gap-2 text-xs font-semibold ${
            active_pdp_product ? 'bottom-20 lg:bottom-16' : 'bottom-16'
          }`}
        >
          <CheckCircle2
            className="w-4 h-4 text-promo-lime shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{toast_message}</span>
        </div>
      ) : null}

      {/* Banco de pruebas flotante inferior izquierda */}
      <aside
        aria-label="Banco de pruebas de estado, recomendaciones, prefetch y tema"
        className={`fixed left-3 sm:left-5 z-30 max-w-[calc(100vw-88px)] rounded-2xl border border-border-subtle bg-surface/95 backdrop-blur-xs shadow-xl px-2.5 py-2 flex flex-wrap items-center gap-1.5 ${
          active_pdp_product ? 'bottom-20 lg:bottom-5' : 'bottom-3 sm:bottom-5'
        }`}
      >
        <span className="inline-flex items-center px-2 py-1 rounded-md bg-surface-muted text-[11px] font-mono font-semibold text-text-secondary whitespace-nowrap">
          bridge: {BRIDGE_MODE}
        </span>

        <span
          title="Prefetch con debounce 130ms"
          className="inline-flex items-center px-2 py-1 rounded-md bg-surface-muted text-[11px] font-mono font-semibold text-text-primary tabular-nums whitespace-nowrap"
        >
          prefetch: {prefetch_count}
        </span>

        {(['ready', 'loading', 'empty', 'error'] as CatalogViewState[]).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => set_view_state(st)}
              className={`min-h-[30px] px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                view_state === st
                  ? 'bg-accent-primary text-on-accent'
                  : 'bg-surface-muted text-text-primary hover:opacity-85'
              }`}
            >
              {st}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() =>
            set_recommendations_state((prev) =>
              prev === 'loading' ? 'ready' : 'loading',
            )
          }
          className="min-h-[30px] px-2 py-1 rounded-lg border border-border-subtle bg-surface text-text-primary text-[11px] font-semibold hover:bg-surface-muted transition-colors cursor-pointer whitespace-nowrap"
        >
          recs: {recommendations_state}
        </button>

        <button
          type="button"
          onClick={() => set_is_auth_modal_open(true)}
          className="min-h-[30px] px-2 py-1 rounded-lg border border-border-subtle bg-surface text-text-primary text-[11px] font-semibold hover:bg-surface-muted transition-colors cursor-pointer whitespace-nowrap"
        >
          Auth/StepUp
        </button>

        <button
          type="button"
          onClick={handle_toggle_theme}
          className="min-h-[30px] px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-text-primary text-[11px] font-semibold hover:bg-surface-muted transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
        >
          <Sparkles
            className="w-3.5 h-3.5 text-accent-primary"
            aria-hidden="true"
          />
          <span>{theme_mode === 'temu-lab' ? 'Temu Lab' : 'Veloza Arena'}</span>
        </button>
      </aside>

      <StickyUtilityRail
        on_open_messages={() => show_toast('Mensajes oficiales (DLP) abiertos.')}
        on_open_feedback={() => show_toast('Panel de comentarios abierto.')}
      />

      {/* Modal de Vista rápida con acceso a Ficha completa */}
      {quick_view_product ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista rápida: ${quick_view_product.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay-modal"
          onClick={() => set_quick_view_product(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-surface text-text-primary border border-border-subtle shadow-2xl p-5 sm:p-6 space-y-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-text-secondary">
                  Vista rápida · Veloza Lab
                </p>
                <h2 className="font-display text-base sm:text-lg font-bold text-text-primary mt-0.5 leading-snug">
                  {quick_view_product.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => set_quick_view_product(null)}
                aria-label="Cerrar vista rápida"
                className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="aspect-square rounded-xl bg-surface-muted/70 border border-border-subtle flex items-center justify-center">
                <ProductIllustrationSvg
                  svg_id={quick_view_product.image_svg_id}
                  class_name="w-36 h-36"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="text-2xl font-extrabold text-urgency whitespace-nowrap">
                    {format_cop(quick_view_product.price_cop)}
                  </span>
                  {quick_view_product.original_price_cop !== null ? (
                    <span className="text-xs line-through text-price-muted whitespace-nowrap">
                      {format_cop(quick_view_product.original_price_cop)}
                    </span>
                  ) : null}
                </div>

                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  {quick_view_product.short_description}
                </p>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      handle_add_to_cart(quick_view_product);
                      set_quick_view_product(null);
                    }}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    <Plus className="w-3.5 h-3.5 -ml-1" aria-hidden="true" />
                    <span>Agregar al carrito</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handle_open_product(quick_view_product)}
                    className="w-full min-h-[42px] px-4 py-2 rounded-full border border-border-subtle bg-surface hover:bg-surface-muted text-text-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center cursor-pointer"
                  >
                    Ver ficha completa
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Modal Auth (Módulo 3) + Modal Step-Up apilable encima */}
      <AuthModal
        is_open={is_auth_modal_open}
        is_blocked_by_step_up={is_step_up_open}
        benefits={BOOTSTRAP_MOCK.auth_benefits}
        on_close={() => set_is_auth_modal_open(false)}
        on_submit_identifier={handle_auth_identifier}
        on_oauth_click={handle_oauth_click}
        on_help_click={() => show_toast('Asistencia de acceso: verifica tu correo o teléfono.')}
        on_legal_click={(doc) =>
          show_toast(
            doc === 'terms'
              ? 'Términos de uso de Veloza Lab'
              : 'Política de privacidad de Veloza Lab',
          )
        }
      />

      <StepUpVerifyModal
        is_open={is_step_up_open}
        challenge={STEP_UP_CHALLENGE_MOCK}
        on_close={() => set_is_step_up_open(false)}
        on_verify={handle_step_up_verify}
      />

      {/* Modal informativo de Escrow o Sesión activa */}
      {info_modal !== 'none' ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            info_modal === 'session'
              ? 'Cuenta verificada'
              : 'Seguridad y custodia Escrow'
          }
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay-modal"
          onClick={() => set_info_modal('none')}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface text-text-primary border border-border-subtle shadow-2xl p-6 space-y-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {info_modal === 'session' ? (
                  <Lock className="w-5 h-5 text-trust-green" aria-hidden="true" />
                ) : (
                  <ShieldCheck
                    className="w-5 h-5 text-trust-green"
                    aria-hidden="true"
                  />
                )}
                <h2 className="font-display text-lg font-bold text-text-primary">
                  {info_modal === 'session'
                    ? 'Sesión activa verificada'
                    : 'Custodia Escrow y alerta anti-phishing'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => set_info_modal('none')}
                aria-label="Cerrar diálogo"
                className="w-9 h-9 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {info_modal === 'session' && session ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-border-subtle bg-surface-page p-4 space-y-1">
                  <p className="text-sm font-bold text-text-primary">
                    {session.display_name}
                  </p>
                  <p className="text-xs text-text-secondary">{session.email}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      set_session(null);
                      set_info_modal('none');
                      show_toast('Sesión cerrada.');
                    }}
                    className="flex-1 min-h-[42px] rounded-full border border-border-subtle bg-surface-muted text-sm font-semibold text-text-primary cursor-pointer"
                  >
                    Cerrar sesión
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      set_info_modal('none');
                      set_is_auth_modal_open(true);
                    }}
                    className="flex-1 min-h-[42px] rounded-full bg-accent-primary text-on-accent text-sm font-semibold cursor-pointer"
                  >
                    Probar otra cuenta
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-text-secondary leading-relaxed">
                <p className="text-text-primary font-medium">
                  {BOOTSTRAP_MOCK.trust_alert.phishing_warning}
                </p>
                <p className="text-xs">
                  Cuando recibas un paquete, valida únicamente el código QR o PIN de 6 dígitos dentro del chat oficial de Veloza Lab. Ninguna empresa de mensajería autorizada solicitará ese código fuera de la plataforma.
                </p>
                <button
                  type="button"
                  onClick={() => set_info_modal('none')}
                  className="w-full min-h-[42px] rounded-full bg-trust-green text-on-dark text-sm font-semibold cursor-pointer hover:opacity-95 transition-opacity"
                >
                  Entendido
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
