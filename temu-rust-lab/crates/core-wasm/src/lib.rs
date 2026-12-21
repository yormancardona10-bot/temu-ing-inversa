use core_domain::{
    calculate_bundle_unit_price, format_cop, quote_cart, scan_dlp_violations, CartItem, CartQuote,
    CouponRule, DlpScanResult, DlpViolationKind, ShippingTier,
};
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

#[derive(Debug, Deserialize)]
struct CartItemInput {
    product_id: String,
    title: String,
    unit_price_cop: i64,
    #[serde(default)]
    original_unit_price_cop: Option<i64>,
    quantity: u32,
}

#[derive(Debug, Deserialize)]
struct CouponRuleInput {
    code: String,
    #[serde(default)]
    min_subtotal_cop: i64,
    #[serde(default)]
    fixed_discount_cop: i64,
    #[serde(default)]
    percent_bps: u16,
}

impl From<CartItemInput> for CartItem {
    fn from(input: CartItemInput) -> Self {
        CartItem {
            product_id: input.product_id,
            title: input.title,
            unit_price_cop: input.unit_price_cop,
            original_unit_price_cop: input.original_unit_price_cop,
            quantity: input.quantity,
        }
    }
}

impl From<CouponRuleInput> for CouponRule {
    fn from(input: CouponRuleInput) -> Self {
        CouponRule {
            code: input.code,
            min_subtotal_cop: input.min_subtotal_cop,
            fixed_discount_cop: input.fixed_discount_cop,
            percent_bps: input.percent_bps,
        }
    }
}

#[derive(Debug, Serialize)]
struct ShippingTierOutput {
    tier_name: String,
    shipping_cop: i64,
    free_shipping_threshold_cop: i64,
    remaining_for_free_cop: i64,
}

impl From<ShippingTier> for ShippingTierOutput {
    fn from(tier: ShippingTier) -> Self {
        ShippingTierOutput {
            tier_name: tier.tier_name,
            shipping_cop: tier.shipping_cop,
            free_shipping_threshold_cop: tier.free_shipping_threshold_cop,
            remaining_for_free_cop: tier.remaining_for_free_cop,
        }
    }
}

#[derive(Debug, Serialize)]
struct CartQuoteOutput {
    subtotal_cop: i64,
    bundle_discount_cop: i64,
    coupon_discount_cop: i64,
    shipping_cop: i64,
    total_cop: i64,
    applied_coupons: Vec<String>,
    shipping_tier: ShippingTierOutput,
}

impl From<CartQuote> for CartQuoteOutput {
    fn from(quote: CartQuote) -> Self {
        CartQuoteOutput {
            subtotal_cop: quote.subtotal_cop,
            bundle_discount_cop: quote.bundle_discount_cop,
            coupon_discount_cop: quote.coupon_discount_cop,
            shipping_cop: quote.shipping_cop,
            total_cop: quote.total_cop,
            applied_coupons: quote.applied_coupons,
            shipping_tier: ShippingTierOutput::from(quote.shipping_tier),
        }
    }
}

#[derive(Debug, Serialize)]
struct DlpScanResultOutput {
    is_clean: bool,
    violations: Vec<&'static str>,
    masked_text: String,
}

fn violation_code(kind: DlpViolationKind) -> &'static str {
    match kind {
        DlpViolationKind::ExternalPhone => "external_phone",
        DlpViolationKind::ExternalEmail => "external_email",
        DlpViolationKind::ExternalLink => "external_link",
        DlpViolationKind::OffPlatformPayment => "off_platform_payment",
    }
}

impl From<DlpScanResult> for DlpScanResultOutput {
    fn from(result: DlpScanResult) -> Self {
        DlpScanResultOutput {
            is_clean: result.is_clean,
            violations: result.violations.into_iter().map(violation_code).collect(),
            masked_text: result.masked_text,
        }
    }
}

fn to_js_error(message: impl Into<String>) -> JsValue {
    JsValue::from_str(&message.into())
}

#[wasm_bindgen]
pub fn wasm_quote_cart(items_json: &str, coupons_json: &str) -> Result<String, JsValue> {
    let items_input: Vec<CartItemInput> =
        serde_json::from_str(items_json).map_err(|error| to_js_error(error.to_string()))?;
    let coupons_input: Vec<CouponRuleInput> =
        serde_json::from_str(coupons_json).map_err(|error| to_js_error(error.to_string()))?;

    let items: Vec<CartItem> = items_input.into_iter().map(CartItem::from).collect();
    let coupons: Vec<CouponRule> = coupons_input.into_iter().map(CouponRule::from).collect();

    let quote = quote_cart(&items, &coupons);
    serde_json::to_string(&CartQuoteOutput::from(quote))
        .map_err(|error| to_js_error(error.to_string()))
}

#[wasm_bindgen]
pub fn wasm_scan_dlp(input: &str) -> Result<String, JsValue> {
    let result = scan_dlp_violations(input);
    serde_json::to_string(&DlpScanResultOutput::from(result))
        .map_err(|error| to_js_error(error.to_string()))
}

#[wasm_bindgen]
pub fn wasm_calculate_bundle_unit_price(base_price_cop: i64, qty: u32) -> i64 {
    calculate_bundle_unit_price(base_price_cop, qty)
}

#[wasm_bindgen]
pub fn wasm_format_cop(amount_cop: i64) -> String {
    format_cop(amount_cop)
}
