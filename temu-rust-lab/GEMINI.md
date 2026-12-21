# GEMINI.md — Reglas y Convenciones de `temu-rust-lab/`

## 1. Alcance y Reglas No Negociables
- **Directorio exclusivo:** Todo código, documentación, configuración y logs del laboratorio viven únicamente dentro de `temu-rust-lab/`. No modificar nada fuera de esta carpeta (`WECOM · Veloza` intacto).
- **Control de versiones:** PROHIBIDO ejecutar `git commit` o `git push` autónomos.
- **Secretos:** PROHIBIDO leer, imprimir o crear archivos `.env` reales. Solo se mantiene `.env.example`.
- **Propiedad intelectual y privacidad:**
  - Marca temporal obligatoria: **`Veloza Lab`** (submarcas ficticias: `Veloza Basics`, `Veloza Hogar`, `Veloza Tech`).
  - Cero marcas comerciales de terceros, cero URLs externas de imágenes (usar SVGs inline propios).
  - En alertas anti-phishing usar texto genérico: *"una empresa de mensajería"* (nunca nombres reales de transportadoras).
  - En retos de verificación de seguridad (*step-up auth*) usar **exclusivamente direcciones sintéticas ficticias** (cero PII real).

## 2. Moneda y Precisión Financiera
- **100% enteros `COP`:**
  - Rust: `i64` (cero `f32`/`f64` en lógica de dominio, precios o descuentos).
  - Descuentos porcentuales en puntos básicos enteros (`bps: u16`, ej. `1500` = 15%) o `u8` (`0..=99`).
  - PostgreSQL: `BIGINT`.
  - TypeScript: `number` entero (`Number.isInteger(amount)`).
  - Formato visual: punto de miles sin decimales (ej. `$70.787`).

## 3. Convenciones Técnicas Rust / SQLx / Seguridad
- **`SQLx` en runtime:** Usar `sqlx::query` y `sqlx::query_as` con `#[derive(sqlx::FromRow)]`. **PROHIBIDO** usar macros `sqlx::query!` o `sqlx::query_as!` para no bloquear `cargo check` sin base de datos activa.
- **Custodia Escrow:** El PIN de 6 dígitos en `EscrowOrder` se protege con **HMAC-SHA256 (pepper de entorno) + Argon2id (`argon2`) con sal aleatoria de 16 bytes**, contador `failed_attempts` con bloqueo en `max_attempts = 5` y expiración (`expires_at_unix`).
- **Checkout atómico:** `POST /api/v1/checkout/escrow` exige cabecera `Idempotency-Key` y ejecuta `SELECT ... FOR UPDATE` en orden determinista de `product_id`.
- **Step-Up Auth:** `challenge_id` opaco, *rate limiting* en Valkey/memoria (`STEP_UP_RATE_LIMIT_PER_MIN`), respuesta neutra ante fallos y cero PII real.

## 4. Infraestructura Podman (`127.0.0.1`)
- Todos los puertos enlazados estrictamente a `127.0.0.1`:
  - **PostgreSQL 18:** `127.0.0.1:5432`, volumen montado en `/var/lib/postgresql`.
  - **Valkey 9.2:** `127.0.0.1:6379`.
  - **SeaweedFS (S3):** `127.0.0.1:8333` (master `127.0.0.1:9333`).
  - Perfiles apagados por defecto: `chaos` (Toxiproxy) y `audit` (MobSF).

## 5. Diseño Dual-Theme y Puente con `WECOM · Veloza`
- `data-theme="temu-lab"`: paleta de laboratorio e-commerce (`#fb7701`, `#0aa450`, `#0c5c30`, `#e02e24`, `#6f3bc7`, `#e85a0c`, `#fff4e8`).
- `data-theme="veloza-arena"`: fondo editorial arena `#F5F1E8`, superficies `#FAF7F1` / `#FFFFFF`, líneas `1px` `#D8D0C0`, texto `#1C1B18`.
- `crates/core-domain/src/wecom_bridge.rs` aísla las estructuras puente para futura fusión con `WecomVelozaDB` (Dexie v4/v5, 10 tablas).
