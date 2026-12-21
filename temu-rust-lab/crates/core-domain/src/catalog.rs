use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SocialProofKind {
    Sales,
    Views,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RankingKind {
    BestSeller,
    TopRated,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct RankingBadge {
    pub kind: RankingKind,
    pub category_label: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SellerTier {
    StarSeller,
    RepeatCustomers,
    NewSeller,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ShippingOrigin {
    Local,
    Standard,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct FlashDealInfo {
    pub ends_at_unix: i64,
    pub discount_label: String,
    pub progress_pct: u8,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FeedChannel {
    Home,
    BestSellers,
    TopRated,
    NewIn,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FeedSort {
    Recommended,
    PriceAsc,
    SalesDesc,
    RatingDesc,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct ProductSummary {
    pub id: String,
    pub slug: String,
    pub title: String,
    pub short_description: String,
    pub price_cop: i64,
    pub original_price_cop: Option<i64>,
    pub discount_pct: Option<u8>,
    pub social_proof_count: u64,
    pub social_proof_kind: SocialProofKind,
    pub rating_x10: Option<u8>,
    pub reviews_count: u32,
    pub stock_remaining: Option<u32>,
    pub stock_urgency_label: Option<String>,
    pub is_ad: bool,
    pub brand_name: Option<String>,
    pub pack_badge: Option<String>,
    pub promo_tag: Option<String>,
    pub ranking_badge: Option<RankingBadge>,
    pub seller_tier: Option<SellerTier>,
    pub shipping_origin: ShippingOrigin,
    pub flash_deal: Option<FlashDealInfo>,
    pub category_slug: String,
    pub image_svg_id: String,
    pub inline_svg: Option<String>,
}

pub type ProductCard = ProductSummary;

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn sample_product() -> ProductSummary {
        ProductSummary {
            id: "prod-001".to_string(),
            slug: "organizador-veloza-hogar".to_string(),
            title: "Organizador Veloza Hogar".to_string(),
            short_description: "Organizador plegable de tela resistente para closet.".to_string(),
            price_cop: 70_787,
            original_price_cop: Some(99_900),
            discount_pct: Some(29),
            social_proof_count: 2_700,
            social_proof_kind: SocialProofKind::Sales,
            rating_x10: Some(48),
            reviews_count: 1_234,
            stock_remaining: Some(80),
            stock_urgency_label: Some("Solo hay 80".to_string()),
            is_ad: false,
            brand_name: Some("Veloza Basics".to_string()),
            pack_badge: Some("2pcs".to_string()),
            promo_tag: Some("Oferta de temporada".to_string()),
            ranking_badge: Some(RankingBadge {
                kind: RankingKind::BestSeller,
                category_label: "Hogar y cocina".to_string(),
            }),
            seller_tier: Some(SellerTier::StarSeller),
            shipping_origin: ShippingOrigin::Local,
            flash_deal: Some(FlashDealInfo {
                ends_at_unix: 1_764_000_000,
                discount_label: "-43% últimos 3 días".to_string(),
                progress_pct: 73,
            }),
            category_slug: "hogar-y-cocina".to_string(),
            image_svg_id: "svg-hogar-001".to_string(),
            inline_svg: Some("<svg viewBox=\"0 0 10 10\"></svg>".to_string()),
        }
    }

    #[test]
    fn enums_serialize_to_snake_case() {
        assert_eq!(serde_json::to_string(&SocialProofKind::Sales).unwrap(), "\"sales\"");
        assert_eq!(serde_json::to_string(&SocialProofKind::Views).unwrap(), "\"views\"");
        assert_eq!(
            serde_json::to_string(&RankingKind::BestSeller).unwrap(),
            "\"best_seller\""
        );
        assert_eq!(
            serde_json::to_string(&RankingKind::TopRated).unwrap(),
            "\"top_rated\""
        );
        assert_eq!(
            serde_json::to_string(&SellerTier::StarSeller).unwrap(),
            "\"star_seller\""
        );
        assert_eq!(
            serde_json::to_string(&SellerTier::RepeatCustomers).unwrap(),
            "\"repeat_customers\""
        );
        assert_eq!(
            serde_json::to_string(&SellerTier::NewSeller).unwrap(),
            "\"new_seller\""
        );
        assert_eq!(
            serde_json::to_string(&ShippingOrigin::Local).unwrap(),
            "\"local\""
        );
        assert_eq!(
            serde_json::to_string(&ShippingOrigin::Standard).unwrap(),
            "\"standard\""
        );
    }

    #[test]
    fn feed_enums_serialize_to_snake_case() {
        assert_eq!(serde_json::to_string(&FeedChannel::Home).unwrap(), "\"home\"");
        assert_eq!(
            serde_json::to_string(&FeedChannel::BestSellers).unwrap(),
            "\"best_sellers\""
        );
        assert_eq!(
            serde_json::to_string(&FeedChannel::TopRated).unwrap(),
            "\"top_rated\""
        );
        assert_eq!(
            serde_json::to_string(&FeedChannel::NewIn).unwrap(),
            "\"new_in\""
        );
        assert_eq!(
            serde_json::to_string(&FeedSort::Recommended).unwrap(),
            "\"recommended\""
        );
        assert_eq!(
            serde_json::to_string(&FeedSort::PriceAsc).unwrap(),
            "\"price_asc\""
        );
        assert_eq!(
            serde_json::to_string(&FeedSort::SalesDesc).unwrap(),
            "\"sales_desc\""
        );
        assert_eq!(
            serde_json::to_string(&FeedSort::RatingDesc).unwrap(),
            "\"rating_desc\""
        );
    }

    #[test]
    fn ranking_badge_roundtrip() {
        let badge = RankingBadge {
            kind: RankingKind::TopRated,
            category_label: "Tecnología".to_string(),
        };
        let value = serde_json::to_value(&badge).unwrap();
        assert_eq!(
            value,
            json!({
                "kind": "top_rated",
                "category_label": "Tecnología"
            })
        );
        assert_eq!(serde_json::from_value::<RankingBadge>(value).unwrap(), badge);
    }

    #[test]
    fn flash_deal_info_roundtrip() {
        let flash = FlashDealInfo {
            ends_at_unix: 1_764_000_000,
            discount_label: "-43% últimos 3 días".to_string(),
            progress_pct: 255,
        };
        let value = serde_json::to_value(&flash).unwrap();
        assert_eq!(
            value,
            json!({
                "ends_at_unix": 1_764_000_000_i64,
                "discount_label": "-43% últimos 3 días",
                "progress_pct": 255
            })
        );
        assert_eq!(serde_json::from_value::<FlashDealInfo>(value).unwrap(), flash);
    }

    #[test]
    fn product_summary_serializes_expected_shape() {
        let product = sample_product();
        let value = serde_json::to_value(&product).unwrap();
        assert_eq!(
            value,
            json!({
                "id": "prod-001",
                "slug": "organizador-veloza-hogar",
                "title": "Organizador Veloza Hogar",
                "short_description": "Organizador plegable de tela resistente para closet.",
                "price_cop": 70_787,
                "original_price_cop": 99_900,
                "discount_pct": 29,
                "social_proof_count": 2_700,
                "social_proof_kind": "sales",
                "rating_x10": 48,
                "reviews_count": 1_234,
                "stock_remaining": 80,
                "stock_urgency_label": "Solo hay 80",
                "is_ad": false,
                "brand_name": "Veloza Basics",
                "pack_badge": "2pcs",
                "promo_tag": "Oferta de temporada",
                "ranking_badge": {
                    "kind": "best_seller",
                    "category_label": "Hogar y cocina"
                },
                "seller_tier": "star_seller",
                "shipping_origin": "local",
                "flash_deal": {
                    "ends_at_unix": 1_764_000_000_i64,
                    "discount_label": "-43% últimos 3 días",
                    "progress_pct": 73
                },
                "category_slug": "hogar-y-cocina",
                "image_svg_id": "svg-hogar-001",
                "inline_svg": "<svg viewBox=\"0 0 10 10\"></svg>"
            })
        );
    }

    #[test]
    fn product_summary_roundtrip_with_optional_fields_none() {
        let product = ProductSummary {
            id: "prod-002".to_string(),
            slug: "lampara-veloza-tech".to_string(),
            title: "Lámpara Veloza Tech".to_string(),
            short_description: "Lámpara de escritorio con luz cálida regulable.".to_string(),
            price_cop: 45_900,
            original_price_cop: None,
            discount_pct: None,
            social_proof_count: 14,
            social_proof_kind: SocialProofKind::Views,
            rating_x10: None,
            reviews_count: 0,
            stock_remaining: None,
            stock_urgency_label: None,
            is_ad: true,
            brand_name: None,
            pack_badge: None,
            promo_tag: None,
            ranking_badge: None,
            seller_tier: Some(SellerTier::NewSeller),
            shipping_origin: ShippingOrigin::Standard,
            flash_deal: None,
            category_slug: "tecnologia".to_string(),
            image_svg_id: "svg-tech-002".to_string(),
            inline_svg: None,
        };
        let json = serde_json::to_string(&product).unwrap();
        let back: ProductSummary = serde_json::from_str(&json).unwrap();
        assert_eq!(back, product);
        let card: ProductCard = back.clone();
        assert_eq!(card, product);
        let value = serde_json::to_value(&product).unwrap();
        assert!(value["original_price_cop"].is_null());
        assert!(value["ranking_badge"].is_null());
        assert_eq!(value["social_proof_kind"], "views");
        assert_eq!(value["shipping_origin"], "standard");
        assert_eq!(value["seller_tier"], "new_seller");
    }

    #[test]
    fn product_card_alias_matches_product_summary_serialization() {
        let product: ProductCard = sample_product();
        let converted: ProductSummary = product.clone();
        assert_eq!(
            serde_json::to_value(&product).unwrap(),
            serde_json::to_value(&converted).unwrap()
        );
    }
}
