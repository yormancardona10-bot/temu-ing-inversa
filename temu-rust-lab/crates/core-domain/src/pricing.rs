use serde::{Deserialize, Serialize};

pub const FREE_SHIPPING_THRESHOLD_COP: i64 = 99_900;
const PREFERRED_SHIPPING_THRESHOLD_COP: i64 = 49_900;
const PREFERRED_SHIPPING_COP: i64 = 7_900;
const STANDARD_SHIPPING_COP: i64 = 14_900;
const BUNDLE_TWO_BPS: u16 = 1_000;
const BUNDLE_THREE_PLUS_BPS: u16 = 2_000;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CartItem {
    pub product_id: String,
    pub title: String,
    pub unit_price_cop: i64,
    pub original_unit_price_cop: Option<i64>,
    pub quantity: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CouponRule {
    pub code: String,
    pub min_subtotal_cop: i64,
    pub fixed_discount_cop: i64,
    pub percent_bps: u16,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShippingTier {
    pub tier_name: String,
    pub shipping_cop: i64,
    pub free_shipping_threshold_cop: i64,
    pub remaining_for_free_cop: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CartQuote {
    pub subtotal_cop: i64,
    pub bundle_discount_cop: i64,
    pub coupon_discount_cop: i64,
    pub shipping_cop: i64,
    pub total_cop: i64,
    pub applied_coupons: Vec<String>,
    pub shipping_tier: ShippingTier,
}

fn multiply_cop(amount_cop: i64, quantity: u32) -> i64 {
    let amount = i128::from(amount_cop.max(0));
    let qty = i128::from(quantity);
    i64::try_from(amount.saturating_mul(qty)).unwrap_or(i64::MAX)
}

fn round_percent_cop(amount_cop: i64, bps: u16) -> i64 {
    if amount_cop <= 0 || bps == 0 {
        return 0;
    }
    let amount = i128::from(amount_cop);
    let scaled = amount * i128::from(bps) + 5_000;
    let result = scaled / 10_000;
    i64::try_from(result).unwrap_or(i64::MAX)
}

pub fn calculate_bundle_unit_price(base_price_cop: i64, qty: u32) -> i64 {
    if base_price_cop <= 0 || qty == 0 {
        return 0;
    }
    let bps = match qty {
        0 | 1 => 0,
        2 => BUNDLE_TWO_BPS,
        _ => BUNDLE_THREE_PLUS_BPS,
    };
    if bps == 0 {
        return base_price_cop;
    }
    let discount_cop = round_percent_cop(base_price_cop, bps);
    base_price_cop.saturating_sub(discount_cop).max(0)
}

pub fn evaluate_shipping_tier(subtotal_cop: i64) -> ShippingTier {
    if subtotal_cop <= 0 {
        return ShippingTier {
            tier_name: "carrito_vacio".to_string(),
            shipping_cop: 0,
            free_shipping_threshold_cop: FREE_SHIPPING_THRESHOLD_COP,
            remaining_for_free_cop: FREE_SHIPPING_THRESHOLD_COP,
        };
    }
    if subtotal_cop >= FREE_SHIPPING_THRESHOLD_COP {
        return ShippingTier {
            tier_name: "envio_gratis".to_string(),
            shipping_cop: 0,
            free_shipping_threshold_cop: FREE_SHIPPING_THRESHOLD_COP,
            remaining_for_free_cop: 0,
        };
    }
    let remaining_for_free_cop = FREE_SHIPPING_THRESHOLD_COP - subtotal_cop;
    if subtotal_cop >= PREFERRED_SHIPPING_THRESHOLD_COP {
        return ShippingTier {
            tier_name: "envio_preferente".to_string(),
            shipping_cop: PREFERRED_SHIPPING_COP,
            free_shipping_threshold_cop: FREE_SHIPPING_THRESHOLD_COP,
            remaining_for_free_cop,
        };
    }
    ShippingTier {
        tier_name: "envio_estandar".to_string(),
        shipping_cop: STANDARD_SHIPPING_COP,
        free_shipping_threshold_cop: FREE_SHIPPING_THRESHOLD_COP,
        remaining_for_free_cop,
    }
}

pub fn apply_coupon_stack(subtotal_cop: i64, coupons: &[CouponRule]) -> (i64, Vec<String>) {
    let mut remaining_cop = subtotal_cop.max(0);
    let mut total_discount_cop: i64 = 0;
    let mut applied_coupons = Vec::new();

    for coupon in coupons {
        if remaining_cop <= 0 {
            break;
        }
        if remaining_cop < coupon.min_subtotal_cop.max(0) {
            continue;
        }
        let fixed_cop = coupon.fixed_discount_cop.max(0).min(remaining_cop);
        let after_fixed_cop = remaining_cop - fixed_cop;
        let percent_cop = round_percent_cop(after_fixed_cop, coupon.percent_bps).min(after_fixed_cop);
        let coupon_discount_cop = fixed_cop.saturating_add(percent_cop).min(remaining_cop);
        if coupon_discount_cop <= 0 {
            continue;
        }
        remaining_cop -= coupon_discount_cop;
        total_discount_cop = total_discount_cop.saturating_add(coupon_discount_cop);
        applied_coupons.push(coupon.code.clone());
    }

    (total_discount_cop, applied_coupons)
}

pub fn quote_cart(items: &[CartItem], coupons: &[CouponRule]) -> CartQuote {
    let mut subtotal_cop: i64 = 0;
    let mut bundle_discount_cop: i64 = 0;

    for item in items {
        let gross_line_cop = multiply_cop(item.unit_price_cop, item.quantity);
        let bundle_unit_cop = calculate_bundle_unit_price(item.unit_price_cop, item.quantity);
        let bundle_line_cop = multiply_cop(bundle_unit_cop, item.quantity);
        subtotal_cop = subtotal_cop.saturating_add(gross_line_cop);
        bundle_discount_cop = bundle_discount_cop.saturating_add(gross_line_cop - bundle_line_cop);
    }

    let after_bundle_cop = subtotal_cop.saturating_sub(bundle_discount_cop).max(0);
    let (coupon_discount_cop, applied_coupons) = apply_coupon_stack(after_bundle_cop, coupons);
    let discounted_subtotal_cop = after_bundle_cop.saturating_sub(coupon_discount_cop).max(0);
    let shipping_tier = evaluate_shipping_tier(discounted_subtotal_cop);
    let total_cop = discounted_subtotal_cop.saturating_add(shipping_tier.shipping_cop);

    CartQuote {
        subtotal_cop,
        bundle_discount_cop,
        coupon_discount_cop,
        shipping_cop: shipping_tier.shipping_cop,
        total_cop,
        applied_coupons,
        shipping_tier,
    }
}

pub fn format_cop(amount_cop: i64) -> String {
    let negative = amount_cop < 0;
    let digits = amount_cop.unsigned_abs().to_string();
    let mut formatted = String::with_capacity(digits.len() + digits.len() / 3 + 2);
    if negative {
        formatted.push('-');
    }
    formatted.push('$');
    let first_group_len = match digits.len() % 3 {
        0 => 3,
        remainder => remainder,
    };
    formatted.push_str(&digits[..first_group_len]);
    let mut index = first_group_len;
    while index < digits.len() {
        formatted.push('.');
        formatted.push_str(&digits[index..index + 3]);
        index += 3;
    }
    formatted
}

#[cfg(test)]
mod tests {
    use super::*;

    fn item(product_id: &str, unit_price_cop: i64, quantity: u32) -> CartItem {
        CartItem {
            product_id: product_id.to_string(),
            title: format!("Producto {product_id}"),
            unit_price_cop,
            original_unit_price_cop: Some(unit_price_cop.saturating_add(10_000)),
            quantity,
        }
    }

    fn coupon(
        code: &str,
        min_subtotal_cop: i64,
        fixed_discount_cop: i64,
        percent_bps: u16,
    ) -> CouponRule {
        CouponRule {
            code: code.to_string(),
            min_subtotal_cop,
            fixed_discount_cop,
            percent_bps,
        }
    }

    #[test]
    fn format_cop_groups_thousands_with_dots() {
        assert_eq!(format_cop(0), "$0");
        assert_eq!(format_cop(999), "$999");
        assert_eq!(format_cop(1_000), "$1.000");
        assert_eq!(format_cop(70_787), "$70.787");
        assert_eq!(format_cop(1_234_567), "$1.234.567");
        assert_eq!(format_cop(-70_787), "-$70.787");
        assert_eq!(format_cop(i64::MIN), "-$9.223.372.036.854.775.808");
        assert_eq!(format_cop(i64::MAX), "$9.223.372.036.854.775.807");
    }

    #[test]
    fn bundle_unit_price_applies_tier_discount_by_quantity() {
        assert_eq!(calculate_bundle_unit_price(70_787, 0), 0);
        assert_eq!(calculate_bundle_unit_price(70_787, 1), 70_787);
        assert_eq!(calculate_bundle_unit_price(70_787, 2), 63_708);
        assert_eq!(calculate_bundle_unit_price(70_787, 3), 56_630);
        assert_eq!(calculate_bundle_unit_price(70_787, 10), 56_630);
        assert_eq!(calculate_bundle_unit_price(999, 2), 899);
        assert_eq!(calculate_bundle_unit_price(5, 2), 4);
        assert_eq!(calculate_bundle_unit_price(0, 5), 0);
        assert_eq!(calculate_bundle_unit_price(-100, 5), 0);
        assert_eq!(
            calculate_bundle_unit_price(i64::MAX, 3),
            7_378_697_629_483_820_646
        );
    }

    #[test]
    fn shipping_tier_handles_boundaries() {
        let empty = evaluate_shipping_tier(0);
        assert_eq!(empty.tier_name, "carrito_vacio");
        assert_eq!(empty.shipping_cop, 0);
        assert_eq!(empty.remaining_for_free_cop, FREE_SHIPPING_THRESHOLD_COP);

        let negative = evaluate_shipping_tier(-500);
        assert_eq!(negative, empty);

        let low = evaluate_shipping_tier(1);
        assert_eq!(low.tier_name, "envio_estandar");
        assert_eq!(low.shipping_cop, STANDARD_SHIPPING_COP);
        assert_eq!(low.remaining_for_free_cop, 99_899);

        let just_below_preferred = evaluate_shipping_tier(49_899);
        assert_eq!(just_below_preferred.tier_name, "envio_estandar");
        assert_eq!(just_below_preferred.shipping_cop, STANDARD_SHIPPING_COP);

        let preferred = evaluate_shipping_tier(49_900);
        assert_eq!(preferred.tier_name, "envio_preferente");
        assert_eq!(preferred.shipping_cop, PREFERRED_SHIPPING_COP);
        assert_eq!(preferred.remaining_for_free_cop, 50_000);

        let near_free = evaluate_shipping_tier(99_899);
        assert_eq!(near_free.tier_name, "envio_preferente");
        assert_eq!(near_free.remaining_for_free_cop, 1);

        let free = evaluate_shipping_tier(99_900);
        assert_eq!(free.tier_name, "envio_gratis");
        assert_eq!(free.shipping_cop, 0);
        assert_eq!(free.free_shipping_threshold_cop, FREE_SHIPPING_THRESHOLD_COP);
        assert_eq!(free.remaining_for_free_cop, 0);
        assert_eq!(evaluate_shipping_tier(500_000), free);
    }

    #[test]
    fn coupon_stack_without_coupons_returns_zero() {
        assert_eq!(apply_coupon_stack(70_787, &[]), (0, Vec::new()));
    }

    #[test]
    fn coupon_stack_skips_coupons_below_minimum() {
        let coupons = vec![
            coupon("MIN100", 100_000, 5_000, 0),
            coupon("OK", 50_000, 5_000, 0),
        ];
        let (discount, applied) = apply_coupon_stack(70_787, &coupons);
        assert_eq!(discount, 5_000);
        assert_eq!(applied, vec!["OK".to_string()]);
    }

    #[test]
    fn coupon_stack_rounds_percent_half_up() {
        let coupons = vec![coupon("PCT15", 0, 0, 1_500)];
        let (discount, applied) = apply_coupon_stack(70_787, &coupons);
        assert_eq!(discount, 10_618);
        assert_eq!(applied, vec!["PCT15".to_string()]);
    }

    #[test]
    fn coupon_stack_combines_fixed_and_percent_sequentially() {
        let coupons = vec![
            coupon("FIJO", 90_000, 10_000, 0),
            coupon("PCT10", 90_000, 0, 1_000),
            coupon("NO_ALCANZA", 81_001, 1_000, 0),
        ];
        let (discount, applied) = apply_coupon_stack(100_000, &coupons);
        assert_eq!(discount, 19_000);
        assert_eq!(applied, vec!["FIJO".to_string(), "PCT10".to_string()]);
    }

    #[test]
    fn coupon_stack_caps_discount_at_remaining_subtotal() {
        let coupons = vec![
            coupon("GRANDE", 0, 500_000, 0),
            coupon("EXTRA", 0, 1_000, 0),
        ];
        let (discount, applied) = apply_coupon_stack(30_000, &coupons);
        assert_eq!(discount, 30_000);
        assert_eq!(applied, vec!["GRANDE".to_string()]);

        let percent_cap = vec![coupon("PCT200", 0, 0, 20_000)];
        let (discount, applied) = apply_coupon_stack(30_000, &percent_cap);
        assert_eq!(discount, 30_000);
        assert_eq!(applied, vec!["PCT200".to_string()]);
    }

    #[test]
    fn coupon_stack_ignores_empty_coupons_and_non_positive_subtotals() {
        let empty_rules = vec![coupon("CERO", 0, 0, 0), coupon("NEG", -100, -50, 0)];
        assert_eq!(apply_coupon_stack(10_000, &empty_rules), (0, Vec::new()));
        assert_eq!(apply_coupon_stack(0, &[coupon("FIJO", 0, 1_000, 0)]), (0, Vec::new()));
        assert_eq!(apply_coupon_stack(-10, &[coupon("FIJO", 0, 1_000, 0)]), (0, Vec::new()));
    }

    #[test]
    fn coupon_stack_handles_combined_fixed_and_percent_on_same_coupon() {
        let coupons = vec![coupon("COMBO", 0, 10_000, 1_000)];
        let (discount, applied) = apply_coupon_stack(100_000, &coupons);
        assert_eq!(discount, 19_000);
        assert_eq!(applied, vec!["COMBO".to_string()]);
    }

    #[test]
    fn quote_empty_cart() {
        let quote = quote_cart(&[], &[]);
        assert_eq!(
            quote,
            CartQuote {
                subtotal_cop: 0,
                bundle_discount_cop: 0,
                coupon_discount_cop: 0,
                shipping_cop: 0,
                total_cop: 0,
                applied_coupons: Vec::new(),
                shipping_tier: evaluate_shipping_tier(0),
            }
        );
    }

    #[test]
    fn quote_cart_applies_bundle_coupons_and_free_shipping() {
        let items = vec![item("p1", 70_787, 2), item("p2", 100_000, 1)];
        let coupons = vec![
            coupon("FIJO5K", 100_000, 5_000, 0),
            coupon("PCT10", 100_000, 0, 1_000),
        ];
        let quote = quote_cart(&items, &coupons);

        assert_eq!(quote.subtotal_cop, 241_574);
        assert_eq!(quote.bundle_discount_cop, 14_158);
        assert_eq!(quote.coupon_discount_cop, 27_242);
        assert_eq!(quote.shipping_cop, 0);
        assert_eq!(quote.total_cop, 200_174);
        assert_eq!(quote.applied_coupons, vec!["FIJO5K".to_string(), "PCT10".to_string()]);
        assert_eq!(quote.shipping_tier.tier_name, "envio_gratis");
    }

    #[test]
    fn quote_cart_charges_standard_shipping_for_small_subtotal() {
        let quote = quote_cart(&[item("p1", 30_000, 1)], &[]);
        assert_eq!(quote.subtotal_cop, 30_000);
        assert_eq!(quote.bundle_discount_cop, 0);
        assert_eq!(quote.coupon_discount_cop, 0);
        assert_eq!(quote.shipping_cop, STANDARD_SHIPPING_COP);
        assert_eq!(quote.total_cop, 44_900);
        assert_eq!(quote.shipping_tier.tier_name, "envio_estandar");
        assert_eq!(quote.shipping_tier.remaining_for_free_cop, 69_900);
        assert!(quote.applied_coupons.is_empty());
    }

    #[test]
    fn quote_cart_evaluates_free_shipping_after_discounts() {
        let items = vec![item("p1", 99_900, 1)];
        let coupons = vec![coupon("FIJO1K", 0, 1_000, 0)];
        let quote = quote_cart(&items, &coupons);

        assert_eq!(quote.subtotal_cop, 99_900);
        assert_eq!(quote.coupon_discount_cop, 1_000);
        assert_eq!(quote.shipping_cop, PREFERRED_SHIPPING_COP);
        assert_eq!(quote.total_cop, 106_800);
        assert_eq!(quote.shipping_tier.tier_name, "envio_preferente");
        assert_eq!(quote.shipping_tier.remaining_for_free_cop, 1_000);
    }

    #[test]
    fn quote_cart_applies_coupon_minimum_after_bundle_discount() {
        let items = vec![item("p1", 40_000, 2)];
        let coupons = vec![coupon("MIN75K", 75_000, 5_000, 0)];
        let quote = quote_cart(&items, &coupons);

        assert_eq!(quote.subtotal_cop, 80_000);
        assert_eq!(quote.bundle_discount_cop, 8_000);
        assert_eq!(quote.coupon_discount_cop, 0);
        assert_eq!(quote.total_cop, 79_900);
        assert!(quote.applied_coupons.is_empty());
        assert_eq!(quote.shipping_tier.tier_name, "envio_preferente");
    }

    #[test]
    fn quote_cart_clamps_negative_prices_to_zero() {
        let items = vec![item("p1", -50_000, 3), item("p2", 20_000, 1)];
        let quote = quote_cart(&items, &[]);
        assert_eq!(quote.subtotal_cop, 20_000);
        assert_eq!(quote.bundle_discount_cop, 0);
        assert_eq!(quote.total_cop, 34_900);
    }

    #[test]
    fn quote_cart_saturates_extreme_amounts_without_panicking() {
        let items = vec![item("p1", i64::MAX, 1), item("p2", i64::MAX, 1)];
        let quote = quote_cart(&items, &[coupon("FIJO", 0, 1_000, 0)]);
        assert_eq!(quote.subtotal_cop, i64::MAX);
        assert_eq!(quote.total_cop, i64::MAX - 1_000);
        assert_eq!(quote.shipping_cop, 0);
    }
}
