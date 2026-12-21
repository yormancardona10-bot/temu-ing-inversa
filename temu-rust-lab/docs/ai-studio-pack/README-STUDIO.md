# `docs/ai-studio-pack/` — Índice Rápido para Google AI Studio

Lee únicamente esta carpeta (`temu-rust-lab/docs/ai-studio-pack/`) sin escanear `crates/`:

1. `tokens.css`: Variables semánticas Tailwind v4 (`@theme`) para `data-theme="temu-lab"` y `data-theme="veloza-arena"` (`#F5F1E8`).
2. `types.ts`: Contratos TypeScript 1:1 con `core-domain` (precios enteros `COP`, 10 vistas, Escrow y Step-Up).
3. `catalog.mock.ts`: 16 productos variados en `COP`, 21 categorías padre, 20 subcategorías (`is_hot`), 3 `TopPromoSlot`, `TrustAlert` sanitizada, 10 `SearchTrend`, 6 `HelpMenuItem`, 4 `AuthBenefit` y 1 reto `StepUpChallenge` sintético con SVGs inline.
4. `repositories.ts`: Interfaces `BootstrapRepository`, `CatalogRepository`, `CartRepository`, `AuthRepository` + `MockRepositories` y switch `?bridge=mock|wasm|live`.
5. `INTEGRATION.md`: Guía de los 3 `layoutVariant` (`hero-green`, `channel-light`, `checkout-minimal`), mapa de `props` y reglas estrictas (sin `fetch()`, sin `localStorage` acoplado, sin colores hex quemados).
