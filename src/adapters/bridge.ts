import type {
  BridgeMode,
  BundlePriceCalculation,
  CartLineItem,
  CartQuoteView,
  ProductSummary,
} from '../contracts/types';
import {
  FLASH_DEALS_MOCK,
  FREE_SHIPPING_THRESHOLD_COP,
  MOCK_PRODUCTS_SAMPLE,
  PRODUCTS_MOCK,
} from '../mocks/catalog.mock';
import { PrefetchCache } from './prefetchCache';

const STANDARD_SHIPPING_COP = 12000;

export function resolve_bridge_mode(search_str?: string): BridgeMode {
  const raw_search =
    search_str ??
    (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(raw_search);
  const mode = params.get('bridge');
  if (mode === 'wasm' || mode === 'live' || mode === 'mock') {
    return mode;
  }
  return 'mock';
}

export function calculate_bundle_unit_price_fallback(
  base_unit_price_cop: number,
  quantity: number,
  tier_discount_pct: number = 0,
): BundlePriceCalculation {
  const safe_base = Math.max(0, Math.trunc(base_unit_price_cop));
  const safe_qty = Math.max(1, Math.trunc(quantity));
  const default_pct =
    tier_discount_pct > 0
      ? tier_discount_pct
      : safe_qty >= 3
        ? 14
        : safe_qty === 2
          ? 8
          : 0;
  const clamped_pct = Math.min(80, Math.max(0, default_pct));
  const unit_price_cop = Math.round((safe_base * (100 - clamped_pct)) / 100);
  const total_price_cop = unit_price_cop * safe_qty;
  const savings_cop = Math.max(0, safe_base * safe_qty - total_price_cop);

  return {
    unit_price_cop,
    total_price_cop,
    savings_cop,
  };
}

export function compute_cart_quote(
  items: CartLineItem[],
  free_shipping_threshold_cop: number = FREE_SHIPPING_THRESHOLD_COP,
): CartQuoteView {
  const selected_lines = items.filter((line) => line.selected && line.quantity > 0);
  const subtotal_cop = selected_lines.reduce((sum, line) => {
    const effective_unit = Math.trunc(line.unit_price_cop ?? line.product.price_cop);
    return sum + effective_unit * line.quantity;
  }, 0);
  const selected_count = selected_lines.reduce(
    (sum, line) => sum + line.quantity,
    0,
  );
  const shipping_cop =
    selected_count === 0
      ? 0
      : subtotal_cop >= free_shipping_threshold_cop
        ? 0
        : STANDARD_SHIPPING_COP;
  const discount_cop = 0;
  const total_cop = Math.max(0, subtotal_cop - discount_cop + shipping_cop);

  return {
    subtotal_cop,
    discount_cop,
    shipping_cop,
    free_shipping_threshold_cop,
    total_cop,
    selected_count,
  };
}

export const product_prefetch_cache = new PrefetchCache<ProductSummary | null>({
  max_entries: 40,
  ttl_ms: 60_000,
});

function find_summary_by_slug(slug: string): ProductSummary | null {
  return (
    PRODUCTS_MOCK.find((item) => item.slug === slug) ??
    FLASH_DEALS_MOCK.find((item) => item.slug === slug) ??
    MOCK_PRODUCTS_SAMPLE.find((item) => item.slug === slug) ??
    null
  );
}

export async function prefetch_product_in_bridge(
  slug: string,
  bridge_mode: BridgeMode,
): Promise<ProductSummary | null | undefined> {
  if (bridge_mode === 'mock' || bridge_mode === 'wasm') {
    return product_prefetch_cache.prefetch(slug, async () =>
      find_summary_by_slug(slug),
    );
  }

  // En modo live (OpenCode / Vite proxy /api), este adaptador conectará con:
  // GET /api/v1/products/${encodeURIComponent(slug)}?intent=prefetch
  return product_prefetch_cache.prefetch(slug, async () =>
    find_summary_by_slug(slug),
  );
}

