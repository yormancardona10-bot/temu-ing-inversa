# Veloza Lab (`temu-ing-inversa`)

Frontend modular en **React 19 + TypeScript + Vite + Tailwind CSS v4** para comercio electrónico en pesos colombianos (`COP` enteros) con protección **Escrow** (`WECOM · Veloza`).

## Módulos incluidos

- **Módulo 1 · Shell y navegación (`src/features/shell/`):** cabecera adaptable (`hero-green`, `channel-light`, `checkout-minimal`), barra promocional rotativa, mega-menú de categorías, buscador con sugerencias y rail lateral de utilidades.
- **Módulo 2 · Catálogo y descubrimiento (`src/features/catalog/`):** carrusel de ofertas relámpago, barra de intereses, grillas por canal (`Más vendidos`, `5 estrellas`, `Lo nuevo`) y tarjetas con prefetch en hover/tap.
- **Módulo 3 · Carrito, Auth y Step-Up (`src/features/cart/`, `src/features/auth/`):** resumen de cotización (`CartQuoteView`), barra dinámica de envío gratis, modal de acceso y verificación escalonada apilable (`StepUpVerifyModal`).
- **Módulo 4 · Ficha de producto (`src/features/pdp/`):** galería `1:1` con zoom, selector de variantes con control de inventario, selector de kits/packs con cálculo de precio unitario (`calculate_bundle_unit_price`), reseñas filtrables, bloque de custodia Escrow y barra móvil fija.
- **Adaptadores y contratos (`src/contracts/`, `src/adapters/`):** interfaces unificadas en `snake_case` y puente listo para modos `mock`, `wasm` (`core-wasm`) y `live` (`GET /api/v1/...`).

## Scripts

```bash
npm install
npm run dev      # Servidor local en http://localhost:3000
npm run lint     # Verificación de tipos (tsc --noEmit)
npm run build    # Compilación de producción (vite build)
```
