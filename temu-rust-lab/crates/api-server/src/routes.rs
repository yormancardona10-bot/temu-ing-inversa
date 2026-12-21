use std::collections::BTreeMap;
use std::time::{SystemTime, UNIX_EPOCH};

use axum::{
    extract::{Path, Query, State},
    http::{header, HeaderMap, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use sqlx::Row;

use core_domain::{
    build_synthetic_step_up_challenge, quote_cart, verify_step_up_answer, BootstrapPayload,
    CartItem, CartQuote, CouponRule, EscrowOrder, EscrowStatus, FeedChannel, FeedSort,
    ProductSummary, SellerTier, SocialProofKind, StepUpChallenge, StepUpVerifyRequest,
    StepUpVerifyResponse, ESCROW_MAX_PIN_ATTEMPTS,
};

use crate::state::{AppState, StepUpRecord};

#[derive(Debug, Serialize)]
struct ErrorBody {
    error: String,
}

#[derive(Debug)]
struct ApiError {
    status: StatusCode,
    message: String,
}

impl ApiError {
    fn new(status: StatusCode, message: impl Into<String>) -> Self {
        Self {
            status,
            message: message.into(),
        }
    }

    fn bad_request(message: impl Into<String>) -> Self {
        Self::new(StatusCode::BAD_REQUEST, message)
    }

    fn not_found(message: impl Into<String>) -> Self {
        Self::new(StatusCode::NOT_FOUND, message)
    }

    fn conflict(message: impl Into<String>) -> Self {
        Self::new(StatusCode::CONFLICT, message)
    }

    fn internal(message: impl Into<String>) -> Self {
        Self::new(StatusCode::INTERNAL_SERVER_ERROR, message)
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.status, Json(ErrorBody { error: self.message })).into_response()
    }
}

fn now_unix() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

fn client_key(headers: &HeaderMap) -> String {
    headers
        .get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("anonymous")
        .to_string()
}

fn default_buyer() -> String {
    "buyer-anon".to_string()
}

#[derive(Debug, Serialize)]
struct HealthResponse {
    status: &'static str,
}

#[derive(Debug, Deserialize)]
struct FeedQuery {
    channel: Option<FeedChannel>,
    category: Option<String>,
    sort: Option<FeedSort>,
    cursor: Option<String>,
    limit: Option<usize>,
}

#[derive(Debug, Serialize)]
struct FeedResponse {
    items: Vec<ProductSummary>,
    next_cursor: Option<String>,
    channel: FeedChannel,
    sort: FeedSort,
}

#[derive(Debug, Deserialize)]
struct SearchQuery {
    q: Option<String>,
}

#[derive(Debug, Deserialize)]
struct CartQuoteRequest {
    items: Vec<CartItem>,
    #[serde(default)]
    coupons: Vec<CouponRule>,
}

#[derive(Debug, Deserialize)]
struct CheckoutEscrowRequest {
    #[serde(default = "default_buyer")]
    buyer_id: String,
    items: Vec<CartItem>,
    #[serde(default)]
    coupons: Vec<CouponRule>,
    pin: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CheckoutEscrowResponse {
    order_id: String,
    status: EscrowStatus,
    total_cop: i64,
    expires_at_unix: i64,
    quote: CartQuote,
}

#[derive(Debug, Deserialize, Default)]
struct StepUpChallengeRequest {
    #[serde(default)]
    user_key: Option<String>,
}

async fn health() -> Json<HealthResponse> {
    Json(HealthResponse { status: "ok" })
}

async fn bootstrap(State(state): State<AppState>) -> Json<BootstrapPayload> {
    Json(state.bootstrap.clone())
}

async fn feed(
    State(state): State<AppState>,
    Query(q): Query<FeedQuery>,
) -> Json<FeedResponse> {
    let channel = q.channel.unwrap_or(FeedChannel::Home);
    let sort = q.sort.unwrap_or(FeedSort::Recommended);

    let mut items: Vec<ProductSummary> = state
        .seed_products
        .iter()
        .filter(|p| match channel {
            FeedChannel::Home => true,
            FeedChannel::BestSellers => p.social_proof_kind == SocialProofKind::Sales,
            FeedChannel::TopRated => p.rating_x10.unwrap_or(0) >= 47,
            FeedChannel::NewIn => {
                p.seller_tier == Some(SellerTier::NewSeller)
                    || p.social_proof_kind == SocialProofKind::Views
            }
        })
        .cloned()
        .collect();

    if let Some(category) = q.category.as_deref().map(str::trim).filter(|c| !c.is_empty()) {
        items.retain(|p| p.category_slug.eq_ignore_ascii_case(category));
    }

    match sort {
        FeedSort::Recommended => {}
        FeedSort::PriceAsc => items.sort_by_key(|p| p.price_cop),
        FeedSort::SalesDesc => items.sort_by(|a, b| b.social_proof_count.cmp(&a.social_proof_count)),
        FeedSort::RatingDesc => items.sort_by(|a, b| {
            b.rating_x10
                .unwrap_or(0)
                .cmp(&a.rating_x10.unwrap_or(0))
                .then_with(|| b.reviews_count.cmp(&a.reviews_count))
        }),
    }

    let offset = q
        .cursor
        .as_deref()
        .and_then(|c| c.parse::<usize>().ok())
        .unwrap_or(0);
    let limit = q.limit.unwrap_or(20).clamp(1, 100);
    let total = items.len();
    let page: Vec<ProductSummary> = items.into_iter().skip(offset).take(limit).collect();
    let next_cursor = if offset.saturating_add(page.len()) < total {
        Some((offset + page.len()).to_string())
    } else {
        None
    };

    Json(FeedResponse {
        items: page,
        next_cursor,
        channel,
        sort,
    })
}

async fn search_suggest(
    State(state): State<AppState>,
    Query(q): Query<SearchQuery>,
) -> Json<Vec<String>> {
    let needle = q.q.unwrap_or_default().trim().to_lowercase();
    if needle.is_empty() {
        return Json(Vec::new());
    }

    if let Some(pool) = &state.db {
        if let Ok(rows) = sqlx::query(
            "SELECT title FROM products \
             WHERE search_tsv @@ websearch_to_tsquery('spanish', $1) \
                OR similarity(title, $1) > 0.15 \
             ORDER BY similarity(title, $1) DESC \
             LIMIT 8",
        )
        .bind(&needle)
        .fetch_all(pool)
        .await
        {
            let titles: Vec<String> = rows
                .into_iter()
                .filter_map(|r| r.try_get::<String, _>("title").ok())
                .collect();
            if !titles.is_empty() {
                return Json(titles);
            }
        }
    }

    let suggestions: Vec<String> = state
        .seed_products
        .iter()
        .filter(|p| {
            p.title.to_lowercase().contains(&needle)
                || p.category_slug.to_lowercase().contains(&needle)
        })
        .take(8)
        .map(|p| p.title.clone())
        .collect();

    Json(suggestions)
}

async fn search(
    State(state): State<AppState>,
    Query(q): Query<SearchQuery>,
) -> Json<Vec<ProductSummary>> {
    let needle = q.q.unwrap_or_default().trim().to_lowercase();
    if needle.is_empty() {
        return Json(Vec::new());
    }

    if let Some(pool) = &state.db {
        if let Ok(rows) = sqlx::query(
            "SELECT id FROM products \
             WHERE search_tsv @@ websearch_to_tsquery('spanish', $1) \
                OR similarity(title, $1) > 0.15 \
             ORDER BY ts_rank(search_tsv, websearch_to_tsquery('spanish', $1)) DESC, similarity(title, $1) DESC \
             LIMIT 40",
        )
        .bind(&needle)
        .fetch_all(pool)
        .await
        {
            let ids: Vec<String> = rows
                .into_iter()
                .filter_map(|r| r.try_get::<String, _>("id").ok())
                .collect();
            if !ids.is_empty() {
                let matched: Vec<ProductSummary> = ids
                    .iter()
                    .filter_map(|id| state.seed_products.iter().find(|p| &p.id == id).cloned())
                    .collect();
                if !matched.is_empty() {
                    return Json(matched);
                }
            }
        }
    }

    let results: Vec<ProductSummary> = state
        .seed_products
        .iter()
        .filter(|p| {
            p.title.to_lowercase().contains(&needle)
                || p.short_description.to_lowercase().contains(&needle)
                || p.category_slug.to_lowercase().contains(&needle)
        })
        .take(40)
        .cloned()
        .collect();

    Json(results)
}

#[derive(Debug, Deserialize, Default)]
struct ProductDetailQuery {
    #[serde(default)]
    intent: Option<String>,
}

async fn product_detail(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Query(query): Query<ProductDetailQuery>,
) -> Result<Response, ApiError> {
    let mut product = state
        .seed_products
        .iter()
        .find(|p| p.slug == slug)
        .cloned()
        .ok_or_else(|| ApiError::not_found("producto no encontrado"))?;

    let is_prefetch = query.intent.as_deref() == Some("prefetch");

    if !is_prefetch {
        let new_views = {
            let mut views = state.product_views.write().await;
            let entry = views.entry(product.id.clone()).or_insert(0);
            *entry = entry.saturating_add(1);
            *entry
        };
        {
            let mut events = state.analytics_view_events.write().await;
            *events = events.saturating_add(1);
        }
        if product.social_proof_kind == SocialProofKind::Views {
            product.social_proof_count = new_views;
        }
    }

    let mut response = Json(product).into_response();
    let headers = response.headers_mut();
    if is_prefetch {
        headers.insert(
            header::CACHE_CONTROL,
            HeaderValue::from_static("public, max-age=60, stale-while-revalidate=120"),
        );
        headers.insert("x-prefetch", HeaderValue::from_static("1"));
    } else {
        headers.insert(
            header::CACHE_CONTROL,
            HeaderValue::from_static("private, no-store"),
        );
    }

    Ok(response)
}

async fn cart_recommendations(State(state): State<AppState>) -> Json<Vec<ProductSummary>> {
    let items: Vec<ProductSummary> = state.seed_products.iter().take(6).cloned().collect();
    Json(items)
}

async fn cart_quote(Json(req): Json<CartQuoteRequest>) -> Json<CartQuote> {
    Json(quote_cart(&req.items, &req.coupons))
}

async fn checkout_escrow(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(req): Json<CheckoutEscrowRequest>,
) -> Result<Json<CheckoutEscrowResponse>, ApiError> {
    let idempotency_key = headers
        .get("idempotency-key")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .ok_or_else(|| ApiError::bad_request("la cabecera Idempotency-Key es obligatoria"))?
        .to_string();

    {
        let cached = state.memory_checkout_responses.read().await;
        if let Some(val) = cached.get(&idempotency_key) {
            if let Ok(resp) = serde_json::from_value::<CheckoutEscrowResponse>(val.clone()) {
                return Ok(Json(resp));
            }
        }
    }

    if req.items.is_empty() {
        return Err(ApiError::bad_request("el carrito no puede estar vacío"));
    }

    let mut ordered_qty: BTreeMap<String, u32> = BTreeMap::new();
    for item in &req.items {
        if item.quantity == 0 {
            return Err(ApiError::bad_request("la cantidad debe ser mayor a cero"));
        }
        let entry = ordered_qty.entry(item.product_id.clone()).or_insert(0);
        *entry = entry.saturating_add(item.quantity);
    }

    let quote = quote_cart(&req.items, &req.coupons);
    let now = now_unix();
    let order_id = format!("escrow-{}", uuid::Uuid::new_v4());
    let mut order = EscrowOrder::new(
        order_id.clone(),
        idempotency_key.clone(),
        req.buyer_id.clone(),
        quote.total_cop,
        &req.pin,
        state.escrow_pepper.as_slice(),
        now,
        86_400,
    )
    .map_err(|e| ApiError::bad_request(e.to_string()))?;
    order
        .mark_funded()
        .map_err(|e| ApiError::internal(e.to_string()))?;

    if let Some(pool) = &state.db {
        let mut tx = pool
            .begin()
            .await
            .map_err(|e| ApiError::internal(format!("error iniciando transacción: {e}")))?;

        for (product_id, qty) in &ordered_qty {
            let row = sqlx::query(
                "SELECT available_qty FROM inventory_ledger WHERE product_id = $1 FOR UPDATE",
            )
            .bind(product_id)
            .fetch_optional(&mut *tx)
            .await
            .map_err(|e| ApiError::internal(format!("error bloqueando inventario: {e}")))?;

            let row = row.ok_or_else(|| ApiError::not_found("producto sin registro de inventario"))?;
            let available: i32 = row
                .try_get("available_qty")
                .map_err(|e| ApiError::internal(format!("error leyendo stock: {e}")))?;

            if available < (*qty as i32) {
                return Err(ApiError::conflict("stock insuficiente para completar el pedido"));
            }
        }

        for (product_id, qty) in &ordered_qty {
            sqlx::query(
                "UPDATE inventory_ledger \
                 SET available_qty = available_qty - $1, reserved_qty = reserved_qty + $1, updated_at = now() \
                 WHERE product_id = $2",
            )
            .bind(*qty as i32)
            .bind(product_id)
            .execute(&mut *tx)
            .await
            .map_err(|e| ApiError::internal(format!("error actualizando inventario: {e}")))?;
        }

        sqlx::query(
            "INSERT INTO escrow_orders \
             (order_id, idempotency_key, buyer_id, total_cop, status, pin_hash_phc, failed_attempts, max_attempts, created_at_unix, expires_at_unix) \
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
        )
        .bind(&order.order_id)
        .bind(&order.idempotency_key)
        .bind(&order.buyer_id)
        .bind(order.total_cop)
        .bind("funded_held")
        .bind(&order.pin_hash_phc)
        .bind(i16::from(order.failed_attempts))
        .bind(i16::from(order.max_attempts))
        .bind(order.created_at_unix)
        .bind(order.expires_at_unix)
        .execute(&mut *tx)
        .await
        .map_err(|e| ApiError::internal(format!("error persistiendo orden Escrow: {e}")))?;

        tx.commit()
            .await
            .map_err(|e| ApiError::internal(format!("error confirmando transacción: {e}")))?;
    } else {
        let mut inventory = state.memory_inventory.write().await;

        for (product_id, qty) in &ordered_qty {
            let stock = inventory
                .get(product_id)
                .copied()
                .ok_or_else(|| ApiError::not_found("producto no encontrado"))?;
            if stock < *qty {
                return Err(ApiError::conflict("stock insuficiente"));
            }
        }

        for (product_id, qty) in &ordered_qty {
            if let Some(stock) = inventory.get_mut(product_id) {
                *stock = stock.saturating_sub(*qty);
            }
        }
    }

    let response = CheckoutEscrowResponse {
        order_id: order.order_id.clone(),
        status: order.status,
        total_cop: order.total_cop,
        expires_at_unix: order.expires_at_unix,
        quote,
    };

    {
        let mut orders = state.memory_escrow_orders.write().await;
        orders.insert(order.order_id.clone(), order);
    }
    {
        let mut idem = state.memory_idempotency.write().await;
        idem.insert(idempotency_key.clone(), response.order_id.clone());
    }
    if let Ok(json_val) = serde_json::to_value(&response) {
        let mut cached = state.memory_checkout_responses.write().await;
        cached.insert(idempotency_key, json_val);
    }

    Ok(Json(response))
}

async fn step_up_challenge(
    State(state): State<AppState>,
    headers: HeaderMap,
    req: Option<Json<StepUpChallengeRequest>>,
) -> Result<Json<StepUpChallenge>, ApiError> {
    let now = now_unix();
    let user_key = req
        .and_then(|Json(body)| body.user_key)
        .unwrap_or_else(|| "anon".to_string());
    let rl_key = format!("step-up-challenge:{}:{}", user_key, client_key(&headers));

    if !state.check_rate_limit(&rl_key, now).await {
        return Err(ApiError::new(
            StatusCode::TOO_MANY_REQUESTS,
            "demasiadas solicitudes; intenta más tarde",
        ));
    }

    let challenge_id = format!("chg-{}", uuid::Uuid::new_v4());
    let expires_at_unix = now.saturating_add(300);
    let (challenge, expected_option_id) =
        build_synthetic_step_up_challenge(challenge_id.clone(), expires_at_unix);

    {
        let mut challenges = state.step_up_challenges.write().await;
        challenges.insert(
            challenge_id,
            StepUpRecord {
                expected_option_id,
                expires_at_unix,
                attempts: 0,
            },
        );
    }

    Ok(Json(challenge))
}

async fn step_up_verify(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<StepUpVerifyRequest>,
) -> Json<StepUpVerifyResponse> {
    let now = now_unix();
    let rl_key = format!("step-up-verify:{}", client_key(&headers));
    if !state.check_rate_limit(&rl_key, now).await {
        return Json(StepUpVerifyResponse {
            verified: false,
            message: "No pudimos completar la verificación. Intenta nuevamente más tarde."
                .to_string(),
        });
    }

    let mut challenges = state.step_up_challenges.write().await;
    let Some(record) = challenges.get_mut(&body.challenge_id) else {
        return Json(StepUpVerifyResponse {
            verified: false,
            message: "No pudimos completar la verificación. Verifica tu selección e intenta de nuevo."
                .to_string(),
        });
    };

    record.attempts = record.attempts.saturating_add(1);
    let res = verify_step_up_answer(
        &record.expected_option_id,
        &body.selected_option_id,
        now,
        record.expires_at_unix,
    );

    if res.verified || now > record.expires_at_unix || record.attempts >= ESCROW_MAX_PIN_ATTEMPTS {
        challenges.remove(&body.challenge_id);
    }

    Json(res)
}

pub fn build_router(state: AppState) -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/api/v1/bootstrap", get(bootstrap))
        .route("/api/v1/feed", get(feed))
        .route("/api/v1/search/suggest", get(search_suggest))
        .route("/api/v1/search", get(search))
        .route("/api/v1/products/:slug", get(product_detail))
        .route("/api/v1/cart/recommendations", get(cart_recommendations))
        .route("/api/v1/cart/quote", post(cart_quote))
        .route("/api/v1/checkout/escrow", post(checkout_escrow))
        .route("/api/v1/auth/step-up/challenge", post(step_up_challenge))
        .route("/api/v1/auth/step-up/verify", post(step_up_verify))
        .with_state(state)
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::Request;
    use http_body_util::BodyExt;
    use tower::ServiceExt;

    use crate::seed::{build_bootstrap_payload, generate_seed_products};

    fn test_state() -> AppState {
        AppState::new_in_memory(
            build_bootstrap_payload(),
            generate_seed_products(),
            b"test_pepper_32_bytes_minimum_key!".to_vec(),
            5,
        )
    }

    #[tokio::test]
    async fn product_prefetch_does_not_increment_views_or_analytics() {
        let state = test_state();
        let views_slug = state
            .seed_products
            .iter()
            .find(|p| p.social_proof_kind == SocialProofKind::Views)
            .expect("seed debe tener productos con Views")
            .slug
            .clone();
        let app = build_router(state.clone());

        for _ in 0..3 {
            let res = app
                .clone()
                .oneshot(
                    Request::builder()
                        .uri(format!("/api/v1/products/{views_slug}?intent=prefetch"))
                        .body(Body::empty())
                        .unwrap(),
                )
                .await
                .unwrap();

            assert_eq!(res.status(), StatusCode::OK);
            assert_eq!(
                res.headers().get(header::CACHE_CONTROL).unwrap(),
                "public, max-age=60, stale-while-revalidate=120"
            );
            assert_eq!(res.headers().get("x-prefetch").unwrap(), "1");
        }

        assert_eq!(*state.analytics_view_events.read().await, 0);

        // Visita normal sí incrementa analítica y vistas
        let normal_res = app
            .oneshot(
                Request::builder()
                    .uri(format!("/api/v1/products/{views_slug}"))
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(normal_res.status(), StatusCode::OK);
        assert_eq!(
            normal_res.headers().get(header::CACHE_CONTROL).unwrap(),
            "private, no-store"
        );
        assert_eq!(*state.analytics_view_events.read().await, 1);
    }

    #[tokio::test]
    async fn checkout_escrow_requires_idempotency_key_and_is_idempotent() {
        let state = test_state();
        let first_prod = state.seed_products[0].clone();
        let app = build_router(state);

        let payload = serde_json::json!({
            "buyer_id": "buyer-test",
            "items": [{
                "product_id": first_prod.id,
                "title": first_prod.title,
                "unit_price_cop": first_prod.price_cop,
                "original_unit_price_cop": first_prod.original_price_cop,
                "quantity": 1
            }],
            "coupons": [],
            "pin": "482910"
        });

        let missing_key = app
            .clone()
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/api/v1/checkout/escrow")
                    .header("content-type", "application/json")
                    .body(Body::from(payload.to_string()))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(missing_key.status(), StatusCode::BAD_REQUEST);

        let res1 = app
            .clone()
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/api/v1/checkout/escrow")
                    .header("content-type", "application/json")
                    .header("idempotency-key", "idem-test-001")
                    .body(Body::from(payload.to_string()))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(res1.status(), StatusCode::OK);
        let body1 = res1.into_body().collect().await.unwrap().to_bytes();
        let parsed1: CheckoutEscrowResponse = serde_json::from_slice(&body1).unwrap();

        let res2 = app
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/api/v1/checkout/escrow")
                    .header("content-type", "application/json")
                    .header("idempotency-key", "idem-test-001")
                    .body(Body::from(payload.to_string()))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(res2.status(), StatusCode::OK);
        let body2 = res2.into_body().collect().await.unwrap().to_bytes();
        let parsed2: CheckoutEscrowResponse = serde_json::from_slice(&body2).unwrap();
        assert_eq!(parsed1.order_id, parsed2.order_id);
        assert_eq!(parsed1.total_cop, parsed2.total_cop);
    }
}
