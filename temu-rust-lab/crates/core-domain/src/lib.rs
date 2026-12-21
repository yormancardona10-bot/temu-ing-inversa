pub mod auth;
pub mod bootstrap;
pub mod catalog;
pub mod dlp;
pub mod escrow;
pub mod pricing;
pub mod wecom_bridge;

pub use auth::{
    build_synthetic_step_up_challenge, verify_step_up_answer, AuthChallengeQuestion,
    StepUpChallenge, StepUpVerifyRequest, StepUpVerifyResponse, SyntheticOption,
};
pub use bootstrap::{
    AuthBenefit, BootstrapPayload, CategoryNode, HelpMenuItem, LayoutVariant, SearchTrend,
    SubCategoryNode, TopPromoSlot, TrustAlert,
};
pub use catalog::{
    FeedChannel, FeedSort, FlashDealInfo, ProductCard, ProductSummary, RankingBadge, RankingKind,
    SellerTier, ShippingOrigin, SocialProofKind,
};
pub use dlp::{scan_dlp_violations, DlpScanResult, DlpViolationKind};
pub use escrow::{hash_escrow_pin, EscrowError, EscrowOrder, EscrowStatus, ESCROW_MAX_PIN_ATTEMPTS};
pub use pricing::{
    apply_coupon_stack, calculate_bundle_unit_price, evaluate_shipping_tier, format_cop,
    quote_cart, CartItem, CartQuote, CouponRule, ShippingTier, FREE_SHIPPING_THRESHOLD_COP,
};
pub use wecom_bridge::{OfflineSyncRecord, SyncEnvelope, WecomTableName};
