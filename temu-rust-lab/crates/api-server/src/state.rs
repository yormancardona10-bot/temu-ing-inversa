use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;

use core_domain::{BootstrapPayload, EscrowOrder, ProductSummary, SocialProofKind};
use sqlx::PgPool;

#[derive(Debug, Clone)]
pub struct StepUpRecord {
    pub expected_option_id: String,
    pub expires_at_unix: i64,
    pub attempts: u8,
}

#[derive(Debug, Clone)]
pub struct RateLimitEntry {
    pub count: u32,
    pub window_start_unix: i64,
}

#[derive(Clone)]
pub struct AppState {
    pub db: Option<PgPool>,
    pub valkey_client: Option<redis::Client>,
    pub escrow_pepper: Vec<u8>,
    pub step_up_rate_limit_per_min: u32,
    pub bootstrap: BootstrapPayload,
    pub seed_products: Vec<ProductSummary>,
    pub memory_inventory: Arc<RwLock<HashMap<String, u32>>>,
    pub memory_escrow_orders: Arc<RwLock<HashMap<String, EscrowOrder>>>,
    pub memory_idempotency: Arc<RwLock<HashMap<String, String>>>,
    pub memory_checkout_responses: Arc<RwLock<HashMap<String, serde_json::Value>>>,
    pub product_views: Arc<RwLock<HashMap<String, u64>>>,
    pub analytics_view_events: Arc<RwLock<u64>>,
    pub step_up_challenges: Arc<RwLock<HashMap<String, StepUpRecord>>>,
    pub rate_limits: Arc<RwLock<HashMap<String, RateLimitEntry>>>,
}

impl AppState {
    pub fn new_in_memory(
        bootstrap: BootstrapPayload,
        seed_products: Vec<ProductSummary>,
        escrow_pepper: Vec<u8>,
        step_up_rate_limit_per_min: u32,
    ) -> Self {
        let mut inv = HashMap::new();
        let mut views = HashMap::new();
        for p in &seed_products {
            inv.insert(p.id.clone(), p.stock_remaining.unwrap_or(50));
            let initial_views = if p.social_proof_kind == SocialProofKind::Views {
                p.social_proof_count
            } else {
                0
            };
            views.insert(p.id.clone(), initial_views);
        }

        Self {
            db: None,
            valkey_client: None,
            escrow_pepper,
            step_up_rate_limit_per_min,
            bootstrap,
            seed_products,
            memory_inventory: Arc::new(RwLock::new(inv)),
            memory_escrow_orders: Arc::new(RwLock::new(HashMap::new())),
            memory_idempotency: Arc::new(RwLock::new(HashMap::new())),
            memory_checkout_responses: Arc::new(RwLock::new(HashMap::new())),
            product_views: Arc::new(RwLock::new(views)),
            analytics_view_events: Arc::new(RwLock::new(0)),
            step_up_challenges: Arc::new(RwLock::new(HashMap::new())),
            rate_limits: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub fn with_infra(mut self, db: Option<PgPool>, valkey_client: Option<redis::Client>) -> Self {
        self.db = db;
        self.valkey_client = valkey_client;
        self
    }

    /// Verifica rate limit en Valkey (si está disponible) o en memoria.
    pub async fn check_rate_limit(&self, key: &str, now_unix: i64) -> bool {
        if let Some(client) = &self.valkey_client {
            if let Ok(mut conn) = client.get_multiplexed_async_connection().await {
                let valkey_key = format!("rl:{key}");
                let count: Result<u32, _> = redis::cmd("INCR")
                    .arg(&valkey_key)
                    .query_async(&mut conn)
                    .await;
                if let Ok(c) = count {
                    if c == 1 {
                        let _: Result<(), _> = redis::cmd("EXPIRE")
                            .arg(&valkey_key)
                            .arg(60)
                            .query_async(&mut conn)
                            .await;
                    }
                    return c <= self.step_up_rate_limit_per_min;
                }
            }
        }

        let mut map = self.rate_limits.write().await;
        let entry = map.entry(key.to_string()).or_insert(RateLimitEntry {
            count: 0,
            window_start_unix: now_unix,
        });
        if now_unix.saturating_sub(entry.window_start_unix) >= 60 {
            entry.count = 0;
            entry.window_start_unix = now_unix;
        }
        entry.count = entry.count.saturating_add(1);
        entry.count <= self.step_up_rate_limit_per_min
    }
}
