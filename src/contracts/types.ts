export type LayoutVariant = 'hero-green' | 'channel-light' | 'checkout-minimal';

export type ThemeMode = 'temu-lab' | 'veloza-arena';

export type BridgeMode = 'mock' | 'wasm' | 'live';

export type ChannelKey = 'home' | 'best_sellers' | 'top_rated' | 'new_in' | 'cart';

export interface TopPromoSlot {
  id: string;
  icon_kind: 'truck' | 'return' | 'shield' | 'tag' | 'phone';
  title: string;
  subtitle?: string;
  is_accent?: boolean;
  href?: string;
}

export interface TrustAlert {
  headline: string;
  pillars: string[];
  phishing_warning: string;
  cta_label: string;
}

export interface CategorySubItem {
  id: string;
  slug: string;
  label: string;
  is_hot: boolean;
  thumb_svg_id: string;
}

export interface CategoryNode {
  id: string;
  slug: string;
  label: string;
  children: CategorySubItem[];
}

export interface SearchTrend {
  id: string;
  query: string;
  emoji: string;
}

export interface HelpMenuItem {
  id: string;
  label: string;
  icon_kind: 'headset' | 'shield' | 'chat' | 'check_shield' | 'lock' | 'doc';
  action_key: string;
}

export interface AuthBenefit {
  id: string;
  title: string;
  subtitle: string;
  icon_kind: string;
}

export type SocialProofKind = 'sales' | 'views';

export type SellerTier = 'star_seller' | 'repeat_customers' | 'new_seller';

export type ShippingOrigin = 'local' | 'standard';

export interface ProductSummary {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  price_cop: number;
  original_price_cop: number | null;
  discount_pct: number | null;
  social_proof_count: number;
  social_proof_kind: SocialProofKind;
  rating_x10: number | null;
  reviews_count: number;
  stock_remaining: number | null;
  stock_urgency_label: string | null;
  is_ad: boolean;
  brand_name: string | null;
  pack_badge: string | null;
  promo_tag: string | null;
  ranking_badge: { kind: 'best_seller' | 'top_rated'; category_label: string } | null;
  seller_tier: SellerTier | null;
  shipping_origin: ShippingOrigin;
  flash_deal: {
    ends_at_unix: number;
    discount_label: string;
    progress_pct: number;
  } | null;
  category_slug: string;
  image_svg_id: string;
}

export interface BootstrapPayload {
  promo_slots_left: TopPromoSlot;
  rotating_center_slots: TopPromoSlot[];
  promo_slot_right: TopPromoSlot;
  search_placeholders: string[];
  trust_alert: TrustAlert;
  categories: CategoryNode[];
  search_trends: SearchTrend[];
  help_menu: HelpMenuItem[];
  auth_benefits: AuthBenefit[];
}

export interface CartItem {
  product: ProductSummary;
  quantity: number;
}

export interface AuthSession {
  user_id: string;
  display_name: string;
  email: string;
}

export type FeedSortKey = 'recommended' | 'sales_desc' | 'price_asc' | 'rating_desc';

export type CatalogViewState = 'ready' | 'loading' | 'empty' | 'error';

export interface InterestChip {
  id: string;
  slug: string;
  label: string;
}

export interface SortOption {
  key: FeedSortKey;
  label: string;
}

export interface CartLineItem {
  line_key?: string;
  product: ProductSummary;
  quantity: number;
  selected: boolean;
  variant_id?: string;
  variant_label?: string;
  bundle_tier_id?: string;
  bundle_label?: string;
  unit_price_cop?: number;
}

export interface CartQuoteView {
  subtotal_cop: number;
  discount_cop: number;
  shipping_cop: number;
  free_shipping_threshold_cop: number;
  total_cop: number;
  selected_count: number;
}

export interface StepUpChallengeOption {
  id: string;
  masked_label: string;
}

export interface StepUpChallenge {
  challenge_id: string;
  question: string;
  options: StepUpChallengeOption[];
}

export type AuthProviderKey = 'google' | 'facebook' | 'apple';

export interface CatalogQuery {
  channel?: ChannelKey;
  category_slug?: string;
  search_query?: string;
  sort?: FeedSortKey;
  cursor?: string | null;
  limit?: number;
  offset?: number;
}

export interface ProductVariantOption {
  id: string;
  group_label: string;
  value_label: string;
  swatch_token?: string;
  stock_remaining: number;
  in_stock: boolean;
}

export interface BundleTier {
  id: string;
  quantity: number;
  label: string;
  badge_label?: string;
  unit_price_cop: number;
  total_price_cop: number;
  savings_cop: number;
}

export interface ProductReview {
  id: string;
  author_alias: string;
  rating_x10: number;
  created_label: string;
  variant_summary: string;
  body: string;
  helpful_count: number;
  has_media: boolean;
}

export interface ProductDetail extends ProductSummary {
  gallery_svg_ids: string[];
  variants: ProductVariantOption[];
  bundle_tiers: BundleTier[];
  reviews: ProductReview[];
  rating_breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
  highlights: string[];
  escrow_guarantee_summary: string;
}

export interface BundlePriceCalculation {
  unit_price_cop: number;
  total_price_cop: number;
  savings_cop: number;
}

export type CalculateBundleUnitPriceFn = (
  base_unit_price_cop: number,
  quantity: number,
  tier_discount_pct?: number,
) => BundlePriceCalculation;

