# temu-rust-lab

## 1. Propósito

Laboratorio de desarrollo Rust/WASM con marca temporal **Veloza Lab**. Los precios se manejan como enteros `i64` en COP (sin punto decimal). Futura integración con el módulo **WECOM Veloza** para unificación de estructuras y dominio.

## 2. Estructura del monorepo

```
infra/podman      → configuración y manifiestos de podman-compose
crates/core-domain → lógica de dominio, modelos y puentes WECOM
crates/core-wasm   → compilación a WASM y pruebas de sandbox
crates/api-server  → servidor HTTP/API con sqlx y Valkey
docs/specs         → especificaciones técnicas y diagramas
docs/ai-studio-pack → validación y ejemplos del pack Google AI Studio
```

## 3. Comandos de infraestructura (podman-compose)

- `podman-compose up -d`                     → levanta PostgreSQL, Valkey y SeaweedFS
- `podman-compose up -d --exclude=chaos`     → sin perfil de caos (Toxiproxy)
- `podman-compose up -d --exclude=audit`     → sin perfil de auditorio (MobSF)
- `podman-compose down`                      → detiene y remueve contenedores

Todos los puertos están enlazados a `127.0.0.1`.

## 4. Compilación, pruebas Rust/WASM y validación Google AI Studio

- `cargo build --release`                     → compila el binario Rust
- `cargo test`                                 → ejecuta tests unitarios
- `cargo build --target wasm32-unknown-unknown` → genera el módulo WASM
- `wasm-pack test --target browser`            → pruebas en entorno de navegador
- `google-ai-studio validate --pack ./docs/ai-studio-pack` → verifica la sintaxis y recursos del pack
