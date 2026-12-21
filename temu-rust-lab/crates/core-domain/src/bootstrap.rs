use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum LayoutVariant {
    HeroGreen,
    ChannelLight,
    CheckoutMinimal,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TopPromoSlot {
    pub id: String,
    pub position: String,
    pub title: String,
    pub subtitle: String,
    pub icon_name: String,
    pub highlight_color: Option<String>,
    pub rotating_messages: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrustAlert {
    pub headline: String,
    pub badges: Vec<String>,
    pub phishing_warning: String,
    pub cta_label: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SubCategoryNode {
    pub id: String,
    pub slug: String,
    pub name: String,
    pub is_hot: bool,
    pub thumb_svg_id: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CategoryNode {
    pub id: String,
    pub slug: String,
    pub name: String,
    pub is_hot: bool,
    pub thumb_svg_id: String,
    pub subcategories: Vec<SubCategoryNode>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SearchTrend {
    pub id: String,
    pub label: String,
    pub is_hot: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HelpMenuItem {
    pub id: String,
    pub title: String,
    pub description: String,
    pub action_route: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AuthBenefit {
    pub id: String,
    pub title: String,
    pub subtitle: String,
    pub icon_name: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BootstrapPayload {
    pub brand_name: String,
    pub top_promo_slots: Vec<TopPromoSlot>,
    pub trust_alert: TrustAlert,
    pub categories: Vec<CategoryNode>,
    pub search_trends: Vec<SearchTrend>,
    pub help_items: Vec<HelpMenuItem>,
    pub auth_benefits: Vec<AuthBenefit>,
    pub search_placeholder: String,
}
