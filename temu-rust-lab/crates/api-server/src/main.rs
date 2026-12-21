mod routes;
mod seed;
mod state;

use std::net::SocketAddr;

use sqlx::postgres::PgPoolOptions;
use tracing::{info, warn};

use crate::seed::{build_bootstrap_payload, generate_seed_products};
use crate::state::AppState;

#[tokio::main]
async fn main() {
    let _ = dotenvy::dotenv();

    tracing_subscriber::fmt()
        .with_env_filter(
            std::env::var("RUST_LOG")
                .unwrap_or_else(|_| "info,api_server=debug".to_string()),
        )
        .init();

    let bind_addr: SocketAddr = std::env::var("API_BIND_ADDR")
        .unwrap_or_else(|_| "127.0.0.1:8080".to_string())
        .parse()
        .expect("API_BIND_ADDR inválido");

    let escrow_pepper = match std::env::var("ESCROW_PEPPER") {
        Ok(val) if !val.trim().is_empty() => val.into_bytes(),
        _ => {
            warn!("ESCROW_PEPPER no configurado; generando pepper efímero en memoria para desarrollo local");
            let mut buf = vec![0u8; 32];
            getrandom::getrandom(&mut buf).expect("falló generación de entropía para ESCROW_PEPPER");
            buf
        }
    };

    let step_up_rate_limit = std::env::var("STEP_UP_RATE_LIMIT_PER_MIN")
        .ok()
        .and_then(|v| v.parse::<u32>().ok())
        .unwrap_or(5);

    let db = match std::env::var("DATABASE_URL") {
        Ok(url) if !url.is_empty() => match PgPoolOptions::new().max_connections(10).connect(&url).await {
            Ok(pool) => {
                info!("Conectado a PostgreSQL 18");
                Some(pool)
            }
            Err(err) => {
                warn!("No se pudo conectar a PostgreSQL ({err}); usando modo en memoria");
                None
            }
        },
        _ => {
            warn!("DATABASE_URL no configurada; usando modo en memoria con seed de 200 productos");
            None
        }
    };

    let valkey_client = std::env::var("VALKEY_URL")
        .ok()
        .filter(|u| !u.is_empty())
        .and_then(|url| redis::Client::open(url).ok());

    let state = AppState::new_in_memory(
        build_bootstrap_payload(),
        generate_seed_products(),
        escrow_pepper,
        step_up_rate_limit,
    )
    .with_infra(db, valkey_client);

    let app = routes::build_router(state);
    let listener = tokio::net::TcpListener::bind(bind_addr)
        .await
        .expect("No se pudo enlazar el socket TCP");

    info!("Veloza Lab API Server escuchando en http://{bind_addr}");
    axum::serve(listener, app)
        .await
        .expect("Error ejecutando servidor Axum");
}
