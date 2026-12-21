import type {
  AuthProviderKey,
  AuthSession,
  BootstrapPayload,
  CartItem,
  CartQuote,
  CartQuoteView,
  CategoryNode,
  CheckoutEscrowRequest,
  CheckoutEscrowResponse,
  CouponRule,
  FeedChannel,
  FeedResponse,
  FeedSort,
  InterestChip,
  ProductCard,
  ShippingTier,
  SortOption,
  StepUpChallenge,
  StepUpVerifyRequest,
  StepUpVerifyResponse,
} from "./types";

import {
  MOCK_AUTH_SESSION,
  MOCK_BOOTSTRAP,
  MOCK_INTEREST_CHIPS,
  MOCK_PRODUCTS,
  MOCK_SORT_OPTIONS,
  MOCK_STEP_UP_CHALLENGE,
} from "./catalog.mock";

export type BridgeMode = "mock" | "wasm" | "live";

export interface FeedQuery {
  channel?: FeedChannel;
  sort?: FeedSort;
  cursor?: string | null;
  limit?: number;
  category_slug?: string | null;
}

export interface BootstrapRepository {
  get_bootstrap(): Promise<BootstrapPayload>;
}

export interface CatalogRepository {
  get_feed(query?: FeedQuery): Promise<FeedResponse>;
  get_flash_deals(limit?: number): Promise<ProductCard[]>;
  get_categories(): Promise<CategoryNode[]>;
  get_interest_chips(): Promise<InterestChip[]>;
  get_sort_options(): Promise<SortOption[]>;
  get_product(idOrSlug: string): Promise<ProductCard | null>;
  prefetch_product(slug: string): Promise<ProductCard | null>;
  search_suggest(query: string): Promise<string[]>;
  search(query: string): Promise<ProductCard[]>;
}

export interface CartRepository {
  quote_cart(items: CartItem[], coupons?: CouponRule[]): Promise<CartQuote>;
  quote_cart_view(items: CartItem[], coupons?: CouponRule[]): Promise<CartQuoteView>;
  get_recommendations(): Promise<ProductCard[]>;
  checkout_escrow(request: CheckoutEscrowRequest): Promise<CheckoutEscrowResponse>;
}

export interface AuthRepository {
  get_session(): Promise<AuthSession>;
  sign_in_with_provider(provider: AuthProviderKey): Promise<AuthSession>;
  get_step_up_challenge(): Promise<StepUpChallenge>;
  verify_step_up(request: StepUpVerifyRequest): Promise<StepUpVerifyResponse>;
}

export interface Repositories {
  mode: BridgeMode;
  bootstrap: BootstrapRepository;
  catalog: CatalogRepository;
  cart: CartRepository;
  auth: AuthRepository;
}

const DEFAULT_CHANNEL: FeedChannel = "home";
const DEFAULT_SORT: FeedSort = "recommended";
const DEFAULT_LIMIT = 12;
const RECOMMENDATIONS_LIMIT = 6;

const SHIPPING_BASE_COP = 6900;
const FREE_SHIPPING_THRESHOLD_COP = 120000;
const BUNDLE_MIN_QUANTITY = 3;
const BUNDLE_DISCOUNT_BPS = 500;
const BPS_DENOMINATOR = 10000;

const STEP_UP_NEUTRAL_MESSAGE =
  "Solicitud procesada. Continúa con tu compra protegida dentro de la app Veloza Lab.";

function toInteger(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.trunc(value);
}

function toNonNegativeInteger(value: number): number {
  return Math.max(0, toInteger(value));
}

function applyBps(amountCop: number, bps: number): number {
  const safeAmount = toNonNegativeInteger(amountCop);
  const safeBps = toNonNegativeInteger(bps);
  return Math.floor((safeAmount * safeBps) / BPS_DENOMINATOR);
}

function matchesChannel(product: ProductCard, channel: FeedChannel): boolean {
  switch (channel) {
    case "best_sellers":
      return product.ranking_badge?.kind === "best_seller";
    case "top_rated":
      return product.ranking_badge?.kind === "top_rated";
    case "new_in":
      return product.seller_tier === "new_seller";
    case "home":
    default:
      return true;
  }
}

function compareBySort(sort: FeedSort): (a: ProductCard, b: ProductCard) => number {
  switch (sort) {
    case "price_asc":
      return (a, b) => a.price_cop - b.price_cop;
    case "sales_desc":
      return (a, b) => b.social_proof_count - a.social_proof_count;
    case "rating_desc":
      return (a, b) => {
        const left = a.rating_x10 === null ? -1 : a.rating_x10;
        const right = b.rating_x10 === null ? -1 : b.rating_x10;
        return right - left;
      };
    case "recommended":
    default:
      return () => 0;
  }
}

function parseCursor(cursor: string | null | undefined): number {
  if (!cursor) {
    return 0;
  }
  const parsed = Number.parseInt(cursor, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function normalizeLimit(limit: number | undefined): number {
  if (limit === undefined) {
    return DEFAULT_LIMIT;
  }
  const parsed = toInteger(limit);
  return parsed > 0 ? parsed : DEFAULT_LIMIT;
}

function buildShippingTier(merchandiseCop: number, hasItems: boolean): ShippingTier {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_COP - merchandiseCop);
  const isFree = hasItems && merchandiseCop >= FREE_SHIPPING_THRESHOLD_COP;
  const shippingCop = hasItems && !isFree ? SHIPPING_BASE_COP : 0;

  return {
    tier_name: isFree ? "envio-gratis" : "envio-local",
    shipping_cop: shippingCop,
    free_shipping_threshold_cop: FREE_SHIPPING_THRESHOLD_COP,
    remaining_for_free_cop: remaining,
  };
}

export function format_cop(amount_cop: number): string {
  const safeAmount = Number.isFinite(amount_cop) ? Math.trunc(amount_cop) : 0;
  const sign = safeAmount < 0 ? "-" : "";
  const digits = String(Math.abs(safeAmount));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}$${grouped}`;
}

function buildCartQuoteView(quote: CartQuote): CartQuoteView {
  const thresholdCop = toNonNegativeInteger(
    quote.shipping_tier.free_shipping_threshold_cop,
  );
  const remainingCop = toNonNegativeInteger(
    quote.shipping_tier.remaining_for_free_cop,
  );
  const paidTowardFreeCop = Math.max(0, thresholdCop - remainingCop);
  const freeShippingProgressPct =
    thresholdCop === 0
      ? 100
      : Math.min(100, Math.floor((paidTowardFreeCop * 100) / thresholdCop));
  const hasItems = toNonNegativeInteger(quote.subtotal_cop) > 0;
  const peachBannerMessage =
    hasItems && remainingCop > 0
      ? `Agrega ${format_cop(remainingCop)} más para obtener envío gratis.`
      : null;

  return {
    ...quote,
    formatted_subtotal_cop: format_cop(quote.subtotal_cop),
    formatted_bundle_discount_cop: format_cop(quote.bundle_discount_cop),
    formatted_coupon_discount_cop: format_cop(quote.coupon_discount_cop),
    formatted_shipping_cop: format_cop(quote.shipping_cop),
    formatted_total_cop: format_cop(quote.total_cop),
    free_shipping_progress_pct: freeShippingProgressPct,
    peach_banner_message: peachBannerMessage,
  };
}

export function resolve_bridge_mode(search?: string): BridgeMode {
  let rawSearch = search;

  if (rawSearch === undefined) {
    rawSearch =
      typeof window !== "undefined" && typeof window.location !== "undefined"
        ? window.location.search
        : "";
  }

  const query = rawSearch.startsWith("?") ? rawSearch : `?${rawSearch}`;
  const params = new URLSearchParams(query);
  const value = params.get("bridge");

  if (value === "mock" || value === "wasm" || value === "live") {
    return value;
  }

  return "mock";
}

export const resolveBridgeMode = resolve_bridge_mode;

const MOCK_SESSION: AuthSession = MOCK_AUTH_SESSION;

export class MockRepositories
  implements BootstrapRepository, CatalogRepository, CartRepository, AuthRepository
{
  private readonly bootstrapPayload: BootstrapPayload;
  private readonly products: ProductCard[];
  private readonly stepUpChallenge: StepUpChallenge;
  private readonly interestChips: InterestChip[];
  private readonly sortOptions: SortOption[];
  private authSession: AuthSession;

  constructor(
    bootstrapPayload: BootstrapPayload = MOCK_BOOTSTRAP,
    products: ProductCard[] = MOCK_PRODUCTS,
    stepUpChallenge: StepUpChallenge = MOCK_STEP_UP_CHALLENGE,
    interestChips: InterestChip[] = MOCK_INTEREST_CHIPS,
    sortOptions: SortOption[] = MOCK_SORT_OPTIONS,
    authSession: AuthSession = MOCK_SESSION,
  ) {
    this.bootstrapPayload = bootstrapPayload;
    this.products = products;
    this.stepUpChallenge = stepUpChallenge;
    this.interestChips = interestChips;
    this.sortOptions = sortOptions;
    this.authSession = authSession;
  }

  async get_bootstrap(): Promise<BootstrapPayload> {
    return this.bootstrapPayload;
  }

  async get_categories(): Promise<CategoryNode[]> {
    return this.bootstrapPayload.categories;
  }

  async get_interest_chips(): Promise<InterestChip[]> {
    return this.interestChips;
  }

  async get_sort_options(): Promise<SortOption[]> {
    return this.sortOptions;
  }

  async get_flash_deals(limit?: number): Promise<ProductCard[]> {
    const deals = this.products.filter((product) => product.flash_deal !== null);
    if (limit === undefined) {
      return deals;
    }
    return deals.slice(0, toNonNegativeInteger(limit));
  }

  async get_product(idOrSlug: string): Promise<ProductCard | null> {
    const needle = idOrSlug.trim();
    if (needle.length === 0) {
      return null;
    }
    const found = this.products.find(
      (product) => product.id === needle || product.slug === needle,
    );
    return found ?? null;
  }

  async prefetch_product(slug: string): Promise<ProductCard | null> {
    return this.get_product(slug);
  }

  async get_feed(query: FeedQuery = {}): Promise<FeedResponse> {
    const channel = query.channel ?? DEFAULT_CHANNEL;
    const sort = query.sort ?? DEFAULT_SORT;
    const limit = normalizeLimit(query.limit);
    const offset = parseCursor(query.cursor);
    const categorySlug = query.category_slug ?? null;

    const filtered = this.products.filter((product) => {
      if (!matchesChannel(product, channel)) {
        return false;
      }
      if (categorySlug !== null && product.category_slug !== categorySlug) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered].sort(compareBySort(sort));
    const page = sorted.slice(offset, offset + limit);
    const nextOffset = offset + page.length;
    const nextCursor = nextOffset < sorted.length ? String(nextOffset) : null;

    return {
      items: page,
      next_cursor: nextCursor,
      channel,
      sort,
    };
  }

  async search_suggest(query: string): Promise<string[]> {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) {
      return [];
    }

    const suggestions: string[] = [];
    const seen = new Set<string>();
    const candidates = [
      ...this.bootstrapPayload.search_trends.map((trend) => trend.label),
      ...this.products.map((product) => product.title),
    ];

    for (const candidate of candidates) {
      const normalized = candidate.trim();
      const key = normalized.toLowerCase();
      if (normalized.length === 0 || seen.has(key)) {
        continue;
      }
      if (!key.includes(needle)) {
        continue;
      }
      seen.add(key);
      suggestions.push(normalized);
      if (suggestions.length >= 8) {
        break;
      }
    }

    return suggestions;
  }

  async search(query: string): Promise<ProductCard[]> {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) {
      return [];
    }

    return this.products.filter((product) => {
      const haystack = [
        product.title,
        product.brand_name ?? "",
        product.category_slug,
        product.short_description,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }

  async quote_cart(items: CartItem[], coupons: CouponRule[] = []): Promise<CartQuote> {
    let subtotalCop = 0;
    let bundleDiscountCop = 0;

    for (const item of items) {
      const unitPriceCop = toNonNegativeInteger(item.unit_price_cop);
      const quantity = toNonNegativeInteger(item.quantity);
      const lineSubtotalCop = unitPriceCop * quantity;

      subtotalCop += lineSubtotalCop;

      if (quantity >= BUNDLE_MIN_QUANTITY) {
        bundleDiscountCop += applyBps(lineSubtotalCop, BUNDLE_DISCOUNT_BPS);
      }
    }

    const afterBundleCop = Math.max(0, subtotalCop - bundleDiscountCop);

    let couponDiscountCop = 0;
    const appliedCoupons: string[] = [];

    for (const coupon of coupons) {
      const minSubtotalCop = toNonNegativeInteger(coupon.min_subtotal_cop);
      if (subtotalCop < minSubtotalCop) {
        continue;
      }

      const fixedDiscountCop = toNonNegativeInteger(coupon.fixed_discount_cop);
      const percentDiscountCop = applyBps(afterBundleCop, coupon.percent_bps);

      couponDiscountCop += fixedDiscountCop + percentDiscountCop;
      appliedCoupons.push(coupon.code);
    }

    couponDiscountCop = Math.min(couponDiscountCop, afterBundleCop);

    const merchandiseCop = Math.max(0, afterBundleCop - couponDiscountCop);
    const hasItems = items.length > 0 && subtotalCop > 0;
    const shippingTier = buildShippingTier(merchandiseCop, hasItems);
    const totalCop = merchandiseCop + shippingTier.shipping_cop;

    return {
      subtotal_cop: subtotalCop,
      bundle_discount_cop: bundleDiscountCop,
      coupon_discount_cop: couponDiscountCop,
      shipping_cop: shippingTier.shipping_cop,
      total_cop: totalCop,
      applied_coupons: appliedCoupons,
      shipping_tier: shippingTier,
    };
  }

  async quote_cart_view(
    items: CartItem[],
    coupons: CouponRule[] = [],
  ): Promise<CartQuoteView> {
    const quote = await this.quote_cart(items, coupons);
    return buildCartQuoteView(quote);
  }

  async get_recommendations(): Promise<ProductCard[]> {
    return this.products.slice(0, RECOMMENDATIONS_LIMIT);
  }

  async checkout_escrow(
    request: CheckoutEscrowRequest,
  ): Promise<CheckoutEscrowResponse> {
    if (request.items.length === 0) {
      throw new Error("el carrito no puede estar vacío");
    }
    if (!/^\d{6}$/.test(request.pin)) {
      throw new Error("el PIN debe tener exactamente 6 dígitos");
    }

    const quote = await this.quote_cart(request.items, request.coupons);
    const buyerId = request.buyer_id.trim() || "buyer-anon";

    return {
      order_id: `escrow-mock-${buyerId}`,
      status: "funded_held",
      total_cop: quote.total_cop,
      expires_at_unix: this.stepUpChallenge.expires_at_unix,
      quote,
    };
  }

  async get_session(): Promise<AuthSession> {
    return this.authSession;
  }

  async sign_in_with_provider(provider: AuthProviderKey): Promise<AuthSession> {
    this.authSession = {
      ...this.authSession,
      provider,
      is_authenticated: true,
    };
    return this.authSession;
  }

  async get_step_up_challenge(): Promise<StepUpChallenge> {
    return this.stepUpChallenge;
  }

  async verify_step_up(request: StepUpVerifyRequest): Promise<StepUpVerifyResponse> {
    const matchesChallenge = request.challenge_id === this.stepUpChallenge.challenge_id;
    const matchesOption = this.stepUpChallenge.options.some(
      (option) => option.option_id === request.selected_option_id,
    );

    return {
      verified: matchesChallenge && matchesOption,
      message: STEP_UP_NEUTRAL_MESSAGE,
    };
  }
}

const LIVE_SORT_OPTIONS: SortOption[] = [
  { key: "recommended", label: "Recomendado" },
  { key: "sales_desc", label: "Más vendidos" },
  { key: "price_asc", label: "Precio: menor a mayor" },
  { key: "rating_desc", label: "Mejor calificados" },
];

export class LiveRepositories
  implements BootstrapRepository, CatalogRepository, CartRepository, AuthRepository
{
  private readonly baseUrl: string;

  constructor(baseUrl: string = "") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, init);
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status} en ${path}`);
    }
    return (await response.json()) as T;
  }

  private async requestNullable<T>(path: string): Promise<T | null> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: { Accept: "application/json" },
    });
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status} en ${path}`);
    }
    return (await response.json()) as T;
  }

  async get_bootstrap(): Promise<BootstrapPayload> {
    return this.request<BootstrapPayload>("/api/v1/bootstrap");
  }

  async get_feed(query: FeedQuery = {}): Promise<FeedResponse> {
    const params = new URLSearchParams();
    params.set("channel", query.channel ?? DEFAULT_CHANNEL);
    params.set("sort", query.sort ?? DEFAULT_SORT);
    params.set("limit", String(normalizeLimit(query.limit)));
    if (query.cursor) {
      params.set("cursor", query.cursor);
    }
    if (query.category_slug) {
      params.set("category", query.category_slug);
    }
    return this.request<FeedResponse>(`/api/v1/feed?${params.toString()}`);
  }

  async get_flash_deals(limit?: number): Promise<ProductCard[]> {
    const response = await this.get_feed({
      channel: "home",
      limit: DEFAULT_LIMIT,
    });
    const deals = response.items.filter((product) => product.flash_deal !== null);
    if (limit === undefined) {
      return deals;
    }
    return deals.slice(0, toNonNegativeInteger(limit));
  }

  async get_categories(): Promise<CategoryNode[]> {
    const bootstrap = await this.get_bootstrap();
    return bootstrap.categories;
  }

  async get_interest_chips(): Promise<InterestChip[]> {
    const bootstrap = await this.get_bootstrap();
    return bootstrap.categories.map((category, index) => ({
      id: `chip-${category.id}`,
      slug: category.slug,
      label: category.name,
      category_slug: category.slug,
      is_active: index === 0,
    }));
  }

  async get_sort_options(): Promise<SortOption[]> {
    return LIVE_SORT_OPTIONS;
  }

  async get_product(idOrSlug: string): Promise<ProductCard | null> {
    const needle = idOrSlug.trim();
    if (needle.length === 0) {
      return null;
    }
    const slug = encodeURIComponent(needle);
    return this.requestNullable<ProductCard>(`/api/v1/products/${slug}`);
  }

  async prefetch_product(slug: string): Promise<ProductCard | null> {
    const needle = slug.trim();
    if (needle.length === 0) {
      return null;
    }
    const encodedSlug = encodeURIComponent(needle);
    return this.requestNullable<ProductCard>(
      `/api/v1/products/${encodedSlug}?intent=prefetch`,
    );
  }

  async search_suggest(query: string): Promise<string[]> {
    const needle = query.trim();
    if (needle.length === 0) {
      return [];
    }
    const params = new URLSearchParams({ q: needle });
    return this.request<string[]>(`/api/v1/search/suggest?${params.toString()}`);
  }

  async search(query: string): Promise<ProductCard[]> {
    const needle = query.trim();
    if (needle.length === 0) {
      return [];
    }
    const params = new URLSearchParams({ q: needle });
    return this.request<ProductCard[]>(`/api/v1/search?${params.toString()}`);
  }

  async quote_cart(items: CartItem[], coupons: CouponRule[] = []): Promise<CartQuote> {
    return this.request<CartQuote>("/api/v1/cart/quote", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ items, coupons }),
    });
  }

  async quote_cart_view(
    items: CartItem[],
    coupons: CouponRule[] = [],
  ): Promise<CartQuoteView> {
    const quote = await this.quote_cart(items, coupons);
    return buildCartQuoteView(quote);
  }

  async get_recommendations(): Promise<ProductCard[]> {
    return this.request<ProductCard[]>("/api/v1/cart/recommendations");
  }

  async checkout_escrow(
    request: CheckoutEscrowRequest,
  ): Promise<CheckoutEscrowResponse> {
    const idempotencyKey = `escrow-${request.buyer_id}-${Date.now()}-${Math.floor(
      Math.random() * 1000000,
    )}`;
    return this.request<CheckoutEscrowResponse>("/api/v1/checkout/escrow", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(request),
    });
  }

  async get_session(): Promise<AuthSession> {
    return this.request<AuthSession>("/api/v1/auth/session");
  }

  async sign_in_with_provider(provider: AuthProviderKey): Promise<AuthSession> {
    return this.request<AuthSession>("/api/v1/auth/sign-in", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ provider }),
    });
  }

  async get_step_up_challenge(): Promise<StepUpChallenge> {
    return this.request<StepUpChallenge>("/api/v1/auth/step-up/challenge", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });
  }

  async verify_step_up(request: StepUpVerifyRequest): Promise<StepUpVerifyResponse> {
    return this.request<StepUpVerifyResponse>("/api/v1/auth/step-up/verify", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
  }
}

export function create_repositories(mode: BridgeMode = resolve_bridge_mode()): Repositories {
  switch (mode) {
    case "mock": {
      const mock = new MockRepositories();
      return {
        mode,
        bootstrap: mock,
        catalog: mock,
        cart: mock,
        auth: mock,
      };
    }
    case "live": {
      const live = new LiveRepositories();
      return {
        mode,
        bootstrap: live,
        catalog: live,
        cart: live,
        auth: live,
      };
    }
    case "wasm":
    default:
      throw new Error(`Bridge "${mode}" aún no está implementado.`);
  }
}

export const createRepositories = create_repositories;
