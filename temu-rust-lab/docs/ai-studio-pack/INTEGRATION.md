# `INTEGRATION.md` — Guía de integración para Google AI Studio

> **Pack:** `temu-rust-lab/docs/ai-studio-pack/`
> **Fuente de verdad:** `docs/specs/visual-spec-10-vistas.md` + `crates/core-domain/`
> **Marca temporal:** `Veloza Lab` · **Moneda:** enteros `COP` (`$70.787`) · **Assets:** SVG inline propios
>
> **Regla de oro para AI Studio:** la UI consume **repositorios inyectados** y **tokens semánticos**.
> Nunca habla con la red, nunca toca `localStorage` y nunca escribe colores literales.

---

## 0. Contrato del pack

Google AI Studio debe leer **solo** esta carpeta, sin escanear `crates/`:

| Archivo | Rol |
|---|---|
| `tokens.css` | Variables semánticas Tailwind v4 (`@theme`) para `data-theme="temu-lab"` y `data-theme="veloza-arena"`. Único lugar con hex. |
| `types.ts` | Contratos TypeScript 1:1 con `core-domain` (`BootstrapPayload`, `ProductCard`, `CartQuote`, `StepUpChallenge`, etc.). |
| `catalog.mock.ts` | Datos deterministas: 16 productos, 21 categorías padre, 20 subcategorías, 3 `TopPromoSlot`, `TrustAlert`, 10 `SearchTrend`, 6 `HelpMenuItem`, 4 `AuthBenefit` y 1 reto step-up sintético. |
| `repositories.ts` | Interfaces `BootstrapRepository`, `CatalogRepository`, `CartRepository`, `AuthRepository` + `MockRepositories` + `resolve_bridge_mode()` + `create_repositories()` + `format_cop()`. |
| `INTEGRATION.md` | Este documento: variantes de layout, bridge y mapa de props. |

Flujo de dependencias permitido:

```text
Vista/Componente  ──props──▶  Repositorios (interfaces)
                                   ▲
                                   │ implementa
                    ┌──────────────┼──────────────┐
                MockRepositories  WasmRepositories  LiveRepositories
                (catalog.mock)    (core-wasm)        (HTTP/fetch aislado)
```

Los componentes **no conocen** el modo activo. Solo reciben `repositories` (o un hook que los envuelve).

---

## 1. Los 3 `layoutVariant`

El enum de dominio es `LayoutVariant` (`crates/core-domain/src/bootstrap.rs:5`), serializado en **kebab-case**:

```ts
export type LayoutVariant = "hero-green" | "channel-light" | "checkout-minimal";
```

| `layoutVariant` | Vistas que lo usan | Top promo bar | Navbar | Elementos distintivos |
|---|---|---|---|---|
| `hero-green` | `home` | `--color-promo-top-green` | `--color-header-green` | 3 slots promocionales, buscador pill blanco, links blancos, logo naranja redondeado |
| `channel-light` | `best_sellers`, `top_rated`, `new_in` (y overlays de navegación) | `--color-promo-top-dark` | `--color-surface` con borde inferior `--color-border-subtle` | Textos/iconos oscuros, buscador pill con borde oscuro |
| `checkout-minimal` | `cart` | `--color-promo-top-dark` | `--color-surface` simplificada | Logo + candado `--color-trust-green` + “Todos los datos están protegidos”; derecha solo “Iniciar sesión/Registrarse” |

### 1.1. `hero-green` (Home raíz)

- **Top promo bar** (`--color-promo-top-green`) con 3 slots separados por líneas verticales finas:
  - Izquierda: icono camión + **“Envío gratis >”** en `--color-promo-lime` / “Especial para ti”.
  - Centro: mensaje rotativo (`TopPromoSlot.rotating_messages`).
  - Derecha: icono móvil + “Descarga la app de Veloza Lab”.
- **Navbar** (`--color-header-green`):
  - Logo cuadrado naranja redondeado (`--color-accent-primary`) con `brand_name`.
  - Links blancos: “Artículos más vendidos”, “5 estrellas”, “Lo nuevo”, “Categorías ⌄”.
  - Buscador pill blanco con `search_placeholder` + botón circular oscuro.
  - Bloque derecho: “Iniciar sesión/Registrarse”, “Pedidos y cuenta”, “Ayuda”, bandera + “Español”, carrito.
- **Rail lateral** `StickyUtilityRail`: tarjeta vertical blanca flotante con “Mensajes” y “Comentarios” (visible en Home y canales).

### 1.2. `channel-light` (canales y navegación)

- **Top promo bar** (`--color-promo-top-dark`) con los mismos 3 slots rotativos.
- **Navbar blanca** con borde inferior `1px` (`--color-border-subtle`), textos e iconos en `--color-text-primary`, buscador pill con borde oscuro `1px`.
- Se usa en `best_sellers`, `top_rated` y `new_in`.
- Los overlays `categories`, `search` y `help` **heredan** la variante de la vista base que los abre; no crean header propio.

### 1.3. `checkout-minimal` (Carrito)

- **Top promo bar** (`--color-promo-top-dark`).
- **Navbar blanca simplificada**:
  - Izquierda: logo + candado `--color-trust-green` + “Todos los datos están protegidos”.
  - Derecha: únicamente “Iniciar sesión/Registrarse”.
- Sin buscador, sin links de canal y sin rail lateral.

### 1.4. Tabla vista → variante

| Vista (`view`) | `layoutVariant` |
|---|---|
| `home` | `hero-green` |
| `best_sellers` | `channel-light` |
| `top_rated` | `channel-light` |
| `new_in` | `channel-light` |
| `categories` | hereda (`hero-green` o `channel-light`) |
| `search` | hereda (`hero-green` o `channel-light`) |
| `help` | hereda (`hero-green` o `channel-light`) |
| `cart` | `checkout-minimal` |
| `auth-modal` | overlay global (sin header propio) |
| `step-up-auth` | overlay global (sin header propio) |

---

## 2. Switch `?bridge=mock|wasm|live`

El transporte se decide **una sola vez** en el arranque de la app. Las vistas reciben repositorios ya construidos.

### 2.1. `resolve_bridge_mode()`

```ts
export type BridgeMode = "mock" | "wasm" | "live";

export function resolve_bridge_mode(search?: string): BridgeMode {
  let rawSearch = search;
  if (rawSearch === undefined) {
    rawSearch =
      typeof window !== "undefined" && typeof window.location !== "undefined"
        ? window.location.search
        : "";
  }
  const query = rawSearch.startsWith("?") ? rawSearch : `?${rawSearch}`;
  const value = new URLSearchParams(query).get("bridge");
  return value === "mock" || value === "wasm" || value === "live" ? value : "mock";
}
```

Reglas:

- `?bridge=mock` → **modo por defecto** en AI Studio. Datos de `catalog.mock.ts`, cero red.
- `?bridge=wasm` → usa el módulo de `crates/core-wasm`. Mismos contratos, ejecución local/offline.
- `?bridge=live` → adaptadores HTTP contra `api-server`. Es el **único** modo que puede usar `fetch()`.
- Cualquier valor ausente o inválido cae en `mock` (preview seguro y determinista).

### 2.2. `create_repositories()`

```ts
export interface Repositories {
  mode: BridgeMode;
  bootstrap: BootstrapRepository;
  catalog: CatalogRepository;
  cart: CartRepository;
  auth: AuthRepository;
}

export function create_repositories(
  mode: BridgeMode = resolve_bridge_mode(),
): Repositories {
  switch (mode) {
    case "mock": {
      const mock = new MockRepositories();
      return { mode, bootstrap: mock, catalog: mock, cart: mock, auth: mock };
    }
    case "live": {
      const live = new LiveRepositories();
      return { mode, bootstrap: live, catalog: live, cart: live, auth: live };
    }
    case "wasm":
    default:
      throw new Error(`Bridge "${mode}" aún no está implementado.`);
  }
}
```

Uso recomendado en el bootstrap:

```tsx
const mode = resolve_bridge_mode();
const repositories = create_repositories(mode);

<App repositories={repositories} initialView="home" />;
```

### 2.3. Contratos de repositorio

```ts
export interface FeedQuery {
  channel?: FeedChannel;
  sort?: FeedSort;
  cursor?: string | null;
  limit?: number;
  category_slug?: string | null;
}

export interface BootstrapRepository {
  get_bootstrap(): Promise<BootstrapPayload>;
}

export interface CatalogRepository {
  get_feed(query?: FeedQuery): Promise<FeedResponse>;
  get_flash_deals(limit?: number): Promise<ProductCard[]>;
  get_categories(): Promise<CategoryNode[]>;
  get_interest_chips(): Promise<InterestChip[]>;
  get_sort_options(): Promise<SortOption[]>;
  get_product(idOrSlug: string): Promise<ProductCard | null>;
  prefetch_product(slug: string): Promise<ProductCard | null>;
  search_suggest(query: string): Promise<string[]>;
  search(query: string): Promise<ProductCard[]>;
}

export interface CartRepository {
  quote_cart(items: CartItem[], coupons?: CouponRule[]): Promise<CartQuote>;
  quote_cart_view(items: CartItem[], coupons?: CouponRule[]): Promise<CartQuoteView>;
  get_recommendations(): Promise<ProductCard[]>;
  checkout_escrow(request: CheckoutEscrowRequest): Promise<CheckoutEscrowResponse>;
}

export interface AuthRepository {
  get_session(): Promise<AuthSession>;
  sign_in_with_provider(provider: AuthProviderKey): Promise<AuthSession>;
  get_step_up_challenge(): Promise<StepUpChallenge>;
  verify_step_up(request: StepUpVerifyRequest): Promise<StepUpVerifyResponse>;
}
```

Reglas de uso:

- `get_feed()` acepta `FeedQuery` con claves `channel`, `sort`, `cursor`, `limit` y `category_slug`.
- `prefetch_product(slug)` aplica **debounce de 130 ms** antes de resolver y el adaptador `live` lo traduce a `GET /api/v1/products/{slug}?intent=prefetch`.
- `quote_cart_view()` reutiliza `quote_cart()` y añade `formatted_*`, `free_shipping_progress_pct` y `peach_banner_message`.
- Todos los montos formateados salen de `format_cop(amount_cop)`; la UI nunca concatena `$` ni separadores.

### 2.4. Matriz de implementaciones

| Modo | Fuente | Red | Persistencia | Uso |
|---|---|---|---|---|
| `mock` | `catalog.mock.ts` | No | En memoria | Preview de AI Studio, tests visuales |
| `wasm` | `core-wasm` | No | En memoria / bridge offline | Pruebas de lógica Rust en navegador |
| `live` | `api-server` | Sí, solo en adaptadores | La define el backend | Integración real |

Rutas que el adaptador `live` centraliza (ninguna vista las conoce):

- `GET /api/v1/bootstrap` (`get_bootstrap`)
- `GET /api/v1/feed?channel=&sort=&limit=&cursor=&category=` (`get_feed`)
- `GET /api/v1/products/{slug}` (`get_product`)
- `GET /api/v1/products/{slug}?intent=prefetch` (`prefetch_product`)
- `GET /api/v1/search/suggest?q=` (`search_suggest`)
- `GET /api/v1/search?q=` (`search`)
- `POST /api/v1/cart/quote` (`quote_cart`, `quote_cart_view`)
- `GET /api/v1/cart/recommendations` (`get_recommendations`)
- `POST /api/v1/checkout/escrow` (`checkout_escrow`, cabecera `Idempotency-Key` obligatoria)
- `GET /api/v1/auth/session` (`get_session`)
- `POST /api/v1/auth/sign-in` (`sign_in_with_provider`)
- `POST /api/v1/auth/step-up/challenge` (`get_step_up_challenge`)
- `POST /api/v1/auth/step-up/verify` (`verify_step_up`)

---

## 3. Mapa de props por vista

`ProductCard` es alias 1:1 de `ProductSummary` (`crates/core-domain/src/catalog.rs:67`).
Todos los precios son enteros `COP`; la UI solo formatea, nunca calcula con decimales.

### 3.1. Tabla resumen

| # | `view` | Componente raíz | `layoutVariant` | Props obligatorias | Props opcionales |
|---|---|---|---|---|---|
| 1 | `home` | `HomeView` | `hero-green` | `bootstrap`, `flashDeals`, `products`, `activeInterest` | `interests`, `onSelectInterest`, `onQuickView`, `onAddToCart` |
| 2 | `best_sellers` | `ChannelView` | `channel-light` | `channel`, `products` | `sort`, `nextCursor`, `onSortChange`, `onLoadMore`, `onQuickView`, `onAddToCart` |
| 3 | `top_rated` | `ChannelView` | `channel-light` | `channel`, `products` | `sort`, `nextCursor`, `onSortChange`, `onLoadMore`, `onQuickView`, `onAddToCart` |
| 4 | `new_in` | `ChannelView` | `channel-light` | `channel`, `products` | `sort`, `nextCursor`, `onSortChange`, `onLoadMore`, `onQuickView`, `onAddToCart` |
| 5 | `categories` | `CategoriesMegaMenu` | heredada | `categories`, `open` | `onClose`, `onSelectCategory`, `onSelectSubcategory` |
| 6 | `search` | `SearchOverlay` | heredada | `trends`, `query`, `open` | `suggestions`, `results`, `onQueryChange`, `onSelectSuggestion`, `onSubmit`, `onClose` |
| 7 | `help` | `HelpMenu` | heredada | `items`, `open` | `onClose`, `onNavigate` |
| 8 | `cart` | `CartView` | `checkout-minimal` | `items` | `quote`, `recommendations`, `onCheckout`, `onUpdateQuantity`, `onRemove` |
| 9 | `auth-modal` | `AuthModal` | overlay | `open`, `benefits` | `onContinue`, `onClose` |
| 10 | `step-up-auth` | `StepUpAuthView` | overlay | `challenge` | `pending`, `errorMessage`, `onVerify`, `onCancel` |

### 3.2. Detalle por vista

#### Vista 1 — `home`

```ts
interface HomeViewProps {
  layoutVariant: "hero-green";
  bootstrap: BootstrapPayload;      // brand_name, top_promo_slots, trust_alert,
                                    // categories, search_trends, help_items,
                                    // auth_benefits, search_placeholder
  flashDeals: ProductCard[];        // carrusel “Ofertas relámpago”
  interests: string[];              // 10 chips de “Explora tus intereses”
  activeInterest: string;           // chip activo, p. ej. "Recomendado"
  products: ProductCard[];          // grid de 5 columnas
  onSelectInterest(interest: string): void;
  onQuickView(productId: string): void;
  onAddToCart(productId: string): void;
}
```

Subcomponentes y datos:

- `TrustAlertStrip` ← `bootstrap.trust_alert` (`headline`, `badges`, `phishing_warning`, `cta_label`).
- `FlashDealsCarousel` ← `flashDeals`; usa `flash_deal` (`discount_label`, `progress_pct`).
- `CategoryChips` ← `interests` + `activeInterest`.
- `ProductGrid` ← `products` con `ProductCard` de Home (sin título visible en carrusel).

#### Vistas 2–4 — canales `best_sellers`, `top_rated`, `new_in`

```ts
interface ChannelViewProps {
  layoutVariant: "channel-light";
  channel: FeedChannel;             // "best_sellers" | "top_rated" | "new_in"
  sort?: FeedSort;                  // default "recommended"
  products: ProductCard[];
  nextCursor?: string | null;
  chips?: string[];
  activeChip?: string;
  onSelectChip?(chip: string): void;
  onSortChange(sort: FeedSort): void;
  onLoadMore(cursor: string): void;
  onQuickView(productId: string): void;
  onAddToCart(productId: string): void;
}
```

Notas:

- `best_sellers`: ranking `best_seller`, badge `Vendedor estrella`, selector “Filtrar por categoría”.
- `top_rated`: ranking `top_rated`, chips de categoría y variaciones `local`, “Último día”, “Solo hay X”.
- `new_in`: `short_description` en popover sin *layout shift*, `social_proof_kind` (`sales | views`), `seller_tier` `new_seller`, `brand_name` opcional.

#### Vista 5 — `categories`

```ts
interface CategoriesMegaMenuProps {
  open: boolean;
  categories: CategoryNode[];       // 21 categorías padre
  onClose(): void;
  onSelectCategory(slug: string): void;
  onSelectSubcategory(slug: string): void;
}
```

Cada `CategoryNode` contiene `subcategories: SubCategoryNode[]` (20 por columna, `is_hot` pinta `HOT`, `thumb_svg_id` resuelve el SVG inline).

#### Vista 6 — `search`

```ts
interface SearchOverlayProps {
  open: boolean;
  trends: SearchTrend[];            // 10 chips de "Popular ahora"
  query: string;
  suggestions?: string[];
  results?: ProductCard[];
  onQueryChange(query: string): void;
  onSelectSuggestion(query: string): void;
  onSubmit(query: string): void;
  onClose(): void;
}
```

Autocompletado y resultados salen de `CatalogRepository.search_suggest()` y `search()`; el componente no arma URLs.

#### Vista 7 — `help`

```ts
interface HelpMenuProps {
  open: boolean;
  items: HelpMenuItem[];            // 6 entradas
  onClose(): void;
  onNavigate(route: string): void;
}
```

`HelpMenuItem` incluye `action_route`; la alerta anti-phishing usa texto genérico (“una empresa de mensajería”) y nunca nombres reales de transportadoras.

#### Vista 8 — `cart`

```ts
interface CartViewProps {
  layoutVariant: "checkout-minimal";
  items: CartItem[];                // product_id, title, unit_price_cop,
                                    // original_unit_price_cop, quantity
  quote?: CartQuote | null;         // subtotal, bundle, coupon, shipping, total
  recommendations?: ProductCard[];
  onUpdateQuantity(productId: string, quantity: number): void;
  onRemove(productId: string): void;
  onCheckout(idempotencyKey: string): void;
}
```

- `quote` proviene de `CartRepository.quote_cart()` (o `quote_cart_view()` para montos ya formateados) y usa `ShippingTier` (`tier_name`, `remaining_for_free_cop`).
- Estado vacío: CTA de regreso + “Recomendaciones para ti” desde `get_recommendations()`.
- Checkout: `checkout_escrow()` con `Idempotency-Key`; el banner durazno usa `--color-peach-banner`.

#### Vista 9 — `auth-modal`

```ts
interface AuthModalProps {
  open: boolean;
  benefits: AuthBenefit[];          // 4 beneficios
  onContinue(input: { contact: string }): void;
  onClose(): void;
}
```

`contact` es sintético (correo/teléfono de prueba). `onContinue` delega en `sign_in_with_provider(provider)`. CTA naranja con `--color-accent-primary`; backdrop con token de overlay.

#### Vista 10 — `step-up-auth`

```ts
interface StepUpAuthViewProps {
  challenge: StepUpChallenge;       // challenge_id, prompt, options, expires_at_unix
  pending?: boolean;
  errorMessage?: string;
  onVerify(input: StepUpVerifyRequest): void; // challenge_id + selected_option_id
  onCancel(): void;
}
```

- El reto se obtiene con `get_step_up_challenge()` y se valida con `verify_step_up(request)`.
- Opciones 100% sintéticas: `SyntheticOption` con `masked_label` (“Calle Ficticia…”, “Avenida Ejemplo…”, “Carrera Simulada…”, “Transversal Prueba…”).
- Respuesta neutra ante fallos; el componente solo pinta `StepUpVerifyResponse.message`.

### 3.3. Tipos de dominio que AI Studio debe importar de `types.ts`

| Tipo | Uso en vistas |
|---|---|
| `BootstrapPayload`, `TopPromoSlot`, `TrustAlert` | Header, Home, overlays |
| `CategoryNode`, `SubCategoryNode` | Mega menú |
| `SearchTrend`, `HelpMenuItem`, `AuthBenefit` | Search, Help, Auth |
| `ProductSummary` / `ProductCard` | Todas las grillas y carruseles |
| `FeedChannel`, `FeedSort`, `SocialProofKind`, `SellerTier`, `ShippingOrigin`, `FlashDealInfo` | Canales y tarjetas |
| `CartItem`, `CartQuote`, `ShippingTier` | Carrito |
| `StepUpChallenge`, `SyntheticOption`, `StepUpVerifyRequest`, `StepUpVerifyResponse` | Step-Up Auth |
| `EscrowOrder`, `EscrowStatus` | Checkout Escrow |

---

## 4. Reglas estrictas para Google AI Studio

### 4.1. Cero `fetch()` directo en componentes

**Prohibido** dentro de cualquier componente/vista/hook de UI:

- `fetch(...)`, `axios`, `XMLHttpRequest`, `EventSource`, `WebSocket`.
- Construir rutas `/api/v1/...` o concatenar `?q=`.
- Leer `location.search` para decidir transporte dentro de una vista.

**Permitido** únicamente:

- `resolve_bridge_mode()` y `create_repositories()` en el bootstrap de la app.
- `fetch()` dentro de los adaptadores `LiveRepositories` (capa de infraestructura).
- Llamadas a métodos de repositorio desde hooks de datos (`useCatalogFeed`, `useCartQuote`, etc.).

```tsx
// Correcto
const { items } = useCatalogFeed({ channel: "best_sellers", sort: "sales_desc" });

// Incorrecto
useEffect(() => {
  fetch(`/api/v1/search?q=${query}`).then(/* ... */);
}, [query]);
```

### 4.2. Cero `localStorage` acoplado

**Prohibido** en componentes:

- `window.localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`.
- Importar Dexie o `WecomVelozaDB` directamente en la UI.

**Permitido**:

- Un puerto de persistencia inyectado (`StoragePort`) implementado fuera de la vista.
- `UserPreferences` a través del repositorio/bridge correspondiente.
- Preferencias de tema gestionadas por el shell de la app, no por cada componente.

```ts
// Correcto: la vista recibe el dato ya resuelto
<App repositories={repositories} theme="veloza-arena" />;

// Incorrecto
const theme = localStorage.getItem("theme");
```

### 4.3. Cero colores hex quemados

**Prohibido** en `.tsx`, `.jsx`, CSS de componentes, SVG inline o estilos en línea:

- `#fb7701`, `#0aa450`, `#0c5c30`, `#e02e24`, `#6f3bc7`, `#e85a0c`, `#fff4e8`, etc.
- `rgb(...)`, `rgba(...)`, `hsl(...)` y nombres de color CSS (`orange`, `green`, `white`).

**Permitido**:

- Solo variables semánticas expuestas por `tokens.css`.
- `currentColor` en SVGs cuando aplique.
- Los hex existen **únicamente** dentro de `tokens.css`.

Variables semánticas obligatorias:

| Token | Rol |
|---|---|
| `--color-accent-primary` | CTAs, logo, precios promocionales |
| `--color-promo-top-green` | Top promo bar de Home |
| `--color-promo-top-dark` | Top promo bar de canales y carrito |
| `--color-header-green` | Navbar de Home |
| `--color-trust-green` | Candados y fila de confianza |
| `--color-promo-lime` | Destaque “Envío gratis >” |
| `--color-flash-red` | Ofertas relámpago y badges de temporada |
| `--color-seller-star` | Badge “Vendedor estrella” |
| `--color-urgency` | Precios en promo, “Solo hay X”, rankings |
| `--color-peach-banner` | Banner de aviso en Carrito |
| `--color-surface` | Superficies base |
| `--color-surface-muted` | Superficies secundarias |
| `--color-border-subtle` | Bordes finos |
| `--color-price-muted` | Precio tachado |
| `--color-text-primary` | Texto principal |
| `--color-text-secondary` | Texto secundario |
| `--color-overlay-modal` | Backdrop de modales |
| `--color-overlay-dropdown` | Backdrop de buscador/mega menú |

Ambos temas reutilizan **exactamente las mismas variables**; solo cambian sus valores:

```ts
// Único punto de cambio de tema
document.documentElement.dataset.theme = "temu-lab";       // laboratorio
document.documentElement.dataset.theme = "veloza-arena";   // editorial arena
```

`veloza-arena` ajusta fondo editorial arena, superficies claras, bordes `1px` y texto oscuro sin renombrar variables ni tocar componentes.

### 4.4. Reglas adicionales no negociables

- **Dinero:** precios en enteros `COP`; cero `f32`/`f64`; formato con punto de miles y sin decimales (`$70.787`) usando `format_cop(amount_cop)`.
- **Assets:** solo SVG inline propios; cero URLs externas de imágenes.
- **Marca:** `Veloza Lab` y submarcas ficticias (`Veloza Basics`, `Veloza Hogar`, `Veloza Tech`); cero marcas de terceros.
- **Anti-phishing:** texto genérico “una empresa de mensajería”; nunca transportadoras reales.
- **Step-Up:** direcciones 100% sintéticas; cero PII real.
- **Accesibilidad:** `aria-label` en iconos/botones, foco visible y contraste resuelto por tokens.

### 4.5. Checklist antes de pegar código en AI Studio

```bash
# Debe devolver cero resultados en componentes
rg "fetch\(|axios|XMLHttpRequest|localStorage|sessionStorage|indexedDB" src/components
rg "#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(" src/components

# Debe existir un único punto de creación
rg "resolve_bridge_mode|create_repositories" src
```

Criterios de aceptación:

- [ ] La app arranca en `?bridge=mock` sin red y muestra las 10 vistas.
- [ ] `?bridge=wasm` y `?bridge=live` compilan sin cambiar componentes.
- [ ] Ningún componente importa adaptadores concretos ni conoce el modo activo.
- [ ] `data-theme="temu-lab"` y `data-theme="veloza-arena"` alternan sin editar componentes.
- [ ] Cero `fetch`, cero `localStorage`, cero hex fuera de `tokens.css`.
- [ ] Todos los montos se muestran como enteros `COP` formateados.
