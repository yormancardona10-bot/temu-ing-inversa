export type SocialProofKind = "sales" | "views";

export type RankingKind = "best_seller" | "top_rated";

export interface RankingBadge {
  kind: RankingKind;
  category_label: string;
}

export type SellerTier = "star_seller" | "repeat_customers" | "new_seller";

export type ShippingOrigin = "local" | "standard";

export interface FlashDealInfo {
  ends_at_unix: number;
  discount_label: string;
  progress_pct: number;
}

export type FeedChannel = "home" | "best_sellers" | "top_rated" | "new_in";

export type FeedSort = "recommended" | "price_asc" | "sales_desc" | "rating_desc";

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
  ranking_badge: RankingBadge | null;
  seller_tier: SellerTier | null;
  shipping_origin: ShippingOrigin;
  flash_deal: FlashDealInfo | null;
  category_slug: string;
  image_svg_id: string;
  inline_svg: string | null;
}

export type ProductCard = ProductSummary;

export type LayoutVariant = "hero-green" | "channel-light" | "checkout-minimal";

export interface TopPromoSlot {
  id: string;
  position: string;
  title: string;
  subtitle: string;
  icon_name: string;
  highlight_color: string | null;
  rotating_messages: string[];
}

export interface TrustAlert {
  headline: string;
  badges: string[];
  phishing_warning: string;
  cta_label: string;
}

export interface SubCategoryNode {
  id: string;
  slug: string;
  name: string;
  is_hot: boolean;
  thumb_svg_id: string;
}

export interface CategoryNode {
  id: string;
  slug: string;
  name: string;
  is_hot: boolean;
  thumb_svg_id: string;
  subcategories: SubCategoryNode[];
}

export interface SearchTrend {
  id: string;
  label: string;
  is_hot: boolean;
}

export interface HelpMenuItem {
  id: string;
  title: string;
  description: string;
  action_route: string;
}

export interface AuthBenefit {
  id: string;
  title: string;
  subtitle: string;
  icon_name: string;
}

export interface BootstrapPayload {
  brand_name: string;
  top_promo_slots: TopPromoSlot[];
  trust_alert: TrustAlert;
  categories: CategoryNode[];
  search_trends: SearchTrend[];
  help_items: HelpMenuItem[];
  auth_benefits: AuthBenefit[];
  search_placeholder: string;
}

export interface CartItem {
  product_id: string;
  title: string;
  unit_price_cop: number;
  original_unit_price_cop: number | null;
  quantity: number;
}

export interface CouponRule {
  code: string;
  min_subtotal_cop: number;
  fixed_discount_cop: number;
  percent_bps: number;
}

export interface ShippingTier {
  tier_name: string;
  shipping_cop: number;
  free_shipping_threshold_cop: number;
  remaining_for_free_cop: number;
}

export interface CartQuote {
  subtotal_cop: number;
  bundle_discount_cop: number;
  coupon_discount_cop: number;
  shipping_cop: number;
  total_cop: number;
  applied_coupons: string[];
  shipping_tier: ShippingTier;
}

export interface SyntheticOption {
  option_id: string;
  masked_label: string;
}

export interface StepUpChallenge {
  challenge_id: string;
  prompt: string;
  options: SyntheticOption[];
  expires_at_unix: number;
}

export type AuthChallengeQuestion = StepUpChallenge;

export interface StepUpVerifyRequest {
  challenge_id: string;
  selected_option_id: string;
}

export interface StepUpVerifyResponse {
  verified: boolean;
  message: string;
}

export type EscrowStatus =
  | "created"
  | "funded_held"
  | "in_transit"
  | "released_to_seller"
  | "locked_too_many_attempts"
  | "expired"
  | "disputed"
  | "refunded";

export interface FeedResponse {
  items: ProductCard[];
  next_cursor: string | null;
  channel: FeedChannel;
  sort: FeedSort;
}

export interface CheckoutEscrowRequest {
  buyer_id: string;
  items: CartItem[];
  coupons: CouponRule[];
  pin: string;
}

export interface CheckoutEscrowResponse {
  order_id: string;
  status: EscrowStatus;
  total_cop: number;
  expires_at_unix: number;
  quote: CartQuote;
}

export type AuthProviderKey = "google" | "facebook" | "apple";

export interface AuthSession {
  session_id: string;
  user_id: string;
  display_name: string;
  masked_contact: string;
  provider: AuthProviderKey;
  is_authenticated: boolean;
  step_up_verified: boolean;
  expires_at_unix: number;
}

export type FeedSortKey = "recommended" | "sales_desc" | "price_asc" | "rating_desc";

export type CatalogViewState = "ready" | "loading" | "empty" | "error";

export interface InterestChip {
  id: string;
  slug: string;
  label: string;
  category_slug: string;
  is_active: boolean;
}

export interface SortOption {
  key: FeedSortKey;
  label: string;
}

export interface CartLineItem {
  product_id: string;
  slug: string;
  title: string;
  unit_price_cop: number;
  original_unit_price_cop: number | null;
  quantity: number;
  image_svg_id: string;
  inline_svg: string | null;
  shipping_origin: ShippingOrigin;
  stock_urgency_label: string | null;
}

export interface CartQuoteView extends CartQuote {
  formatted_subtotal_cop: string;
  formatted_bundle_discount_cop: string;
  formatted_coupon_discount_cop: string;
  formatted_shipping_cop: string;
  formatted_total_cop: string;
  free_shipping_progress_pct: number;
  peach_banner_message: string | null;
}

export type StepUpChallengeOption = SyntheticOption;
